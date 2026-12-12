export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PublishingStatus = "draft" | "published" | "archived";
export type ProjectDevelopmentStatus =
  | "Completed"
  | "In Development"
  | "Experimental";
export type ProjectCategoryDb =
  | "AI / ML"
  | "Web Development"
  | "Data Science"
  | "Computer Vision"
  | "Other";
export type SkillCategoryDb = "programming" | "web" | "tools";
export type SkillIconKey =
  | "python"
  | "cpp"
  | "java"
  | "html"
  | "css"
  | "git"
  | "github"
  | "code"
  | "terminal"
  | "database"
  | "cpu"
  | "layers";
export type AccentTone = "primary" | "secondary";
export type TimelineAccentTone = "primary" | "secondary" | "muted";
export type ImageRole = "cover" | "screenshot" | "inline";
export type TimelineMilestoneType =
  | "Education"
  | "Learning"
  | "Internship"
  | "Experience"
  | "Milestone";
export type TimelineStatusDb = "Completed" | "In Progress" | "Planned";
export type SocialPlatformDb = "github" | "linkedin" | "x" | "youtube" | "website";
export type ActivityEventType =
  | "project_created"
  | "project_updated"
  | "project_published"
  | "project_unpublished"
  | "project_archived"
  | "project_deleted"
  | "resume_uploaded"
  | "resume_replaced"
  | "profile_updated"
  | "skill_added"
  | "skill_updated"
  | "skill_removed"
  | "timeline_updated"
  | "social_links_updated"
  | "settings_updated";

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string;
          label: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          label?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          label?: string;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_profile: {
        Row: {
          id: number;
          display_name: string;
          brand_initials: string;
          greeting: string;
          headline: string;
          subtitle: string;
          short_intro: string;
          about_heading: string;
          about_bio: Json;
          personality_tags: string[];
          availability_enabled: boolean;
          availability_label: string;
          academic_role: string;
          university: string;
          degree: string;
          expected_graduation_year: number;
          location: string;
          current_focus: string[];
          updated_at: string;
        };
        Insert: {
          id?: number;
          display_name: string;
          brand_initials: string;
          greeting: string;
          headline: string;
          subtitle: string;
          short_intro: string;
          about_heading: string;
          about_bio?: Json;
          personality_tags?: string[];
          availability_enabled?: boolean;
          availability_label: string;
          academic_role: string;
          university: string;
          degree: string;
          expected_graduation_year: number;
          location: string;
          current_focus?: string[];
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          brand_initials?: string;
          greeting?: string;
          headline?: string;
          subtitle?: string;
          short_intro?: string;
          about_heading?: string;
          about_bio?: Json;
          personality_tags?: string[];
          availability_enabled?: boolean;
          availability_label?: string;
          academic_role?: string;
          university?: string;
          degree?: string;
          expected_graduation_year?: number;
          location?: string;
          current_focus?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      skills: {
        Row: {
          id: string;
          name: string;
          slug: string;
          category: SkillCategoryDb;
          category_label: string;
          icon_key: SkillIconKey;
          accent: AccentTone;
          display_order: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          category: SkillCategoryDb;
          category_label: string;
          icon_key: SkillIconKey;
          accent?: AccentTone;
          display_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          category?: SkillCategoryDb;
          category_label?: string;
          icon_key?: SkillIconKey;
          accent?: AccentTone;
          display_order?: number;
          is_visible?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          slug: string;
          title: string;
          short_description: string;
          category: ProjectCategoryDb;
          project_status: ProjectDevelopmentStatus;
          technologies: string[];
          rich_content: Json | null;
          overview_content: Json | null;
          problem_statement_content: Json | null;
          approach_content: Json | null;
          implementation_content: Json | null;
          results_content: Json | null;
          challenges_content: Json | null;
          future_improvements_content: Json | null;
          cover_image_id: string | null;
          github_url: string | null;
          live_demo_url: string | null;
          is_featured: boolean;
          display_order: number;
          publishing_status: PublishingStatus;
          published_snapshot: Json | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          short_description: string;
          category: ProjectCategoryDb;
          project_status?: ProjectDevelopmentStatus;
          technologies?: string[];
          rich_content?: Json | null;
          overview_content?: Json | null;
          problem_statement_content?: Json | null;
          approach_content?: Json | null;
          implementation_content?: Json | null;
          results_content?: Json | null;
          challenges_content?: Json | null;
          future_improvements_content?: Json | null;
          cover_image_id?: string | null;
          github_url?: string | null;
          live_demo_url?: string | null;
          is_featured?: boolean;
          display_order?: number;
          publishing_status?: PublishingStatus;
          published_snapshot?: Json | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          slug?: string;
          title?: string;
          short_description?: string;
          category?: ProjectCategoryDb;
          project_status?: ProjectDevelopmentStatus;
          technologies?: string[];
          rich_content?: Json | null;
          overview_content?: Json | null;
          problem_statement_content?: Json | null;
          approach_content?: Json | null;
          implementation_content?: Json | null;
          results_content?: Json | null;
          challenges_content?: Json | null;
          future_improvements_content?: Json | null;
          cover_image_id?: string | null;
          github_url?: string | null;
          live_demo_url?: string | null;
          is_featured?: boolean;
          display_order?: number;
          publishing_status?: PublishingStatus;
          published_snapshot?: Json | null;
          published_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_cover_image_fkey";
            columns: ["cover_image_id"];
            isOneToOne: false;
            referencedRelation: "project_images";
            referencedColumns: ["id"];
          },
        ];
      };
      project_revisions: {
        Row: {
          id: string;
          project_id: string;
          revision_number: number;
          snapshot: Json;
          is_published_snapshot: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          revision_number: number;
          snapshot: Json;
          is_published_snapshot?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          snapshot?: Json;
          is_published_snapshot?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "project_revisions_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      project_images: {
        Row: {
          id: string;
          project_id: string;
          storage_bucket: string;
          storage_path: string;
          alt_text: string;
          caption: string | null;
          display_order: number;
          image_role: ImageRole;
          mime_type: "image/jpeg" | "image/png" | "image/webp";
          file_size_bytes: number;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          storage_bucket?: string;
          storage_path: string;
          alt_text: string;
          caption?: string | null;
          display_order?: number;
          image_role: ImageRole;
          mime_type: "image/jpeg" | "image/png" | "image/webp";
          file_size_bytes: number;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          alt_text?: string;
          caption?: string | null;
          display_order?: number;
          image_role?: ImageRole;
          is_published?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      resumes: {
        Row: {
          id: string;
          title: string;
          storage_bucket: string;
          storage_path: string;
          original_filename: string;
          file_size_bytes: number;
          mime_type: "application/pdf";
          thumbnail_storage_bucket: string | null;
          thumbnail_storage_path: string | null;
          version: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          storage_bucket?: string;
          storage_path: string;
          original_filename: string;
          file_size_bytes: number;
          mime_type?: "application/pdf";
          thumbnail_storage_bucket?: string | null;
          thumbnail_storage_path?: string | null;
          version?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          thumbnail_storage_bucket?: string | null;
          thumbnail_storage_path?: string | null;
          version?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      timeline_entries: {
        Row: {
          id: string;
          entry_key: string | null;
          label: string;
          title: string;
          organization: string | null;
          institution: string | null;
          subtitle: string | null;
          description: string | null;
          date_label: string | null;
          start_date: string | null;
          end_date: string | null;
          milestone_type: TimelineMilestoneType;
          status: TimelineStatusDb;
          technologies: string[];
          marker_accent: TimelineAccentTone;
          display_order: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          entry_key?: string | null;
          label: string;
          title: string;
          organization?: string | null;
          institution?: string | null;
          subtitle?: string | null;
          description?: string | null;
          date_label?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          milestone_type: TimelineMilestoneType;
          status: TimelineStatusDb;
          technologies?: string[];
          marker_accent?: TimelineAccentTone;
          display_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          entry_key?: string | null;
          label?: string;
          title?: string;
          organization?: string | null;
          institution?: string | null;
          subtitle?: string | null;
          description?: string | null;
          date_label?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          milestone_type?: TimelineMilestoneType;
          status?: TimelineStatusDb;
          technologies?: string[];
          marker_accent?: TimelineAccentTone;
          display_order?: number;
          is_visible?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      social_links: {
        Row: {
          id: string;
          platform: SocialPlatformDb;
          label: string;
          profile_url: string;
          username: string | null;
          is_visible: boolean;
          display_order: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          platform: SocialPlatformDb;
          label: string;
          profile_url: string;
          username?: string | null;
          is_visible?: boolean;
          display_order?: number;
          updated_at?: string;
        };
        Update: {
          platform?: SocialPlatformDb;
          label?: string;
          profile_url?: string;
          username?: string | null;
          is_visible?: boolean;
          display_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: number;
          default_theme: "dark" | "light";
          show_focus_overview: boolean;
          show_about: boolean;
          show_skills: boolean;
          show_projects: boolean;
          show_resume: boolean;
          show_profiles: boolean;
          show_github_stats: boolean;
          show_github_contributions: boolean;
          show_github_languages: boolean;
          show_github_repositories: boolean;
          seo_title: string;
          seo_description: string;
          seo_keywords: string[];
          updated_at: string;
        };
        Insert: {
          id?: number;
          default_theme?: "dark" | "light";
          show_focus_overview?: boolean;
          show_about?: boolean;
          show_skills?: boolean;
          show_projects?: boolean;
          show_resume?: boolean;
          show_profiles?: boolean;
          show_github_stats?: boolean;
          show_github_contributions?: boolean;
          show_github_languages?: boolean;
          show_github_repositories?: boolean;
          seo_title: string;
          seo_description: string;
          seo_keywords?: string[];
          updated_at?: string;
        };
        Update: {
          default_theme?: "dark" | "light";
          show_focus_overview?: boolean;
          show_about?: boolean;
          show_skills?: boolean;
          show_projects?: boolean;
          show_resume?: boolean;
          show_profiles?: boolean;
          show_github_stats?: boolean;
          show_github_contributions?: boolean;
          show_github_languages?: boolean;
          show_github_repositories?: boolean;
          seo_title?: string;
          seo_description?: string;
          seo_keywords?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_private_settings: {
        Row: {
          id: number;
          studio_name: string;
          maintenance_mode: boolean;
          notes: string | null;
          updated_at: string;
        };
        Insert: {
          id?: number;
          studio_name?: string;
          maintenance_mode?: boolean;
          notes?: string | null;
          updated_at?: string;
        };
        Update: {
          studio_name?: string;
          maintenance_mode?: boolean;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_activity_logs: {
        Row: {
          id: string;
          actor_user_id: string | null;
          event_type: ActivityEventType;
          entity_type: string;
          entity_id: string | null;
          summary: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_user_id?: string | null;
          event_type: ActivityEventType;
          entity_type: string;
          entity_id?: string | null;
          summary: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      published_projects: {
        Row: {
          id: string;
          slug: string;
          is_featured: boolean;
          display_order: number;
          published_snapshot: Json;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
  };
}
