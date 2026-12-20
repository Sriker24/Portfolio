const baseUrl = process.argv[2] || "http://127.0.0.1:3026";

async function checkManual(path) {
  const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
  return {
    path,
    status: res.status,
    location: res.headers.get("location"),
    cacheControl: res.headers.get("cache-control"),
    robots: res.headers.get("x-robots-tag"),
  };
}

async function main() {
  const protectedPaths = [
    "/admin",
    "/admin/profile",
    "/admin/skills",
    "/admin/projects",
    "/admin/resume",
    "/admin/timeline",
    "/admin/socials",
    "/admin/settings",
  ];

  const protectedResults = [];
  for (const p of protectedPaths) {
    protectedResults.push(await checkManual(p));
  }

  const loginRes = await fetch(`${baseUrl}/admin/login`, { redirect: "manual" });
  const loginHtml = await loginRes.text();

  const forgotRes = await fetch(`${baseUrl}/admin/forgot-password`, { redirect: "manual" });
  const forgotHtml = await forgotRes.text();

  const resetRes = await fetch(`${baseUrl}/admin/reset-password`, { redirect: "manual" });
  const resetHtml = await resetRes.text();

  const callbackNoCode = await checkManual("/admin/auth/callback?next=https://evil.com");
  const callbackOAuthDenied = await checkManual("/admin/auth/callback?error=access_denied");

  const signoutCrossOrigin = await fetch(`${baseUrl}/admin/auth/signout`, {
    method: "POST",
    headers: { Origin: "https://evil.com" },
    redirect: "manual",
  });

  const homeRes = await fetch(`${baseUrl}/`);
  const homeHtml = await homeRes.text();

  const resumeRes = await fetch(`${baseUrl}/resume/P-Sriker-Resume.pdf`, {
    method: "HEAD",
  });

  console.log(
    JSON.stringify(
      {
        protectedResults,
        loginPage: {
          status: loginRes.status,
          cacheControl: loginRes.headers.get("cache-control"),
          robots: loginRes.headers.get("x-robots-tag"),
          hasBranding: loginHtml.includes("Portfolio Studio"),
          hasPrivateLabel: loginHtml.includes("Private Workspace"),
          hasGoogleButton: loginHtml.includes("Continue with Google"),
          hasForgotLink: loginHtml.includes("/admin/forgot-password"),
          hasBackToPortfolio: loginHtml.includes("Back to portfolio"),
          hasSignUpTrap: /create\s+account/i.test(loginHtml),
          hasServiceRoleLeak: loginHtml.toLowerCase().includes("service_role"),
        },
        forgotPage: {
          status: forgotRes.status,
          hasHeading: forgotHtml.includes("Reset administrator password"),
          hasBackToLogin: forgotHtml.includes("/admin/login"),
        },
        resetPageUnauthenticated: {
          status: resetRes.status,
          showsExpiredOrRequiredState:
            resetHtml.includes("recovery session is missing or has expired") ||
            resetHtml.includes("Request reset link"),
          hidesPasswordUpdateInput: !resetHtml.includes('id="new-password"'),
        },
        callbackProbes: {
          callbackNoCode,
          callbackOAuthDenied,
        },
        signoutCrossOriginStatus: signoutCrossOrigin.status,
        publicPortfolioRegression: {
          homeStatus: homeRes.status,
          resumeStatus: resumeRes.status,
          hasAdminNavLeak: homeHtml.includes("/admin/login") || homeHtml.includes('href="/admin"'),
          hasAbout: homeHtml.includes("01 / ABOUT ME"),
          hasSkills: homeHtml.includes("02 / TECHNICAL SKILLS"),
          hasProjects: homeHtml.includes("03 / SELECTED WORK"),
          hasResume: homeHtml.includes("04 / RESUME"),
          hasProfiles: homeHtml.includes("05 / DEVELOPER PRESENCE"),
        },
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
