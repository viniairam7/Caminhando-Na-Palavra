CREATE TABLE `daily_devotionals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plan_id` int NOT NULL,
	`day_number` int NOT NULL,
	`verse` text NOT NULL,
	`verse_reference` varchar(255) NOT NULL,
	`explanation` text NOT NULL,
	`prayer` text NOT NULL,
	`practical_application` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `daily_devotionals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `discipleship_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`theme` varchar(255) NOT NULL,
	`custom_theme` text,
	`weeks_duration` int NOT NULL,
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`status` enum('active','paused','completed','cancelled') NOT NULL DEFAULT 'active',
	`completed_weeks` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `discipleship_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`plan_id` int,
	`study_id` int,
	`content` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`age` int,
	`city` varchar(255),
	`church` varchar(255),
	`completed_onboarding` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`plan_id` int NOT NULL,
	`study_id` int,
	`devotional_id` int,
	`type` enum('study','devotional') NOT NULL,
	`completed` int NOT NULL DEFAULT 0,
	`completed_at` timestamp,
	`learnings` text,
	`challenges` text,
	`applied` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`devotional_time` enum('morning','afternoon','evening') NOT NULL DEFAULT 'morning',
	`devotional_hour` int NOT NULL DEFAULT 8,
	`enable_notifications` int NOT NULL DEFAULT 1,
	`enable_audio` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_settings_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `weekly_studies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plan_id` int NOT NULL,
	`week_number` int NOT NULL,
	`title` varchar(500) NOT NULL,
	`bible_text` text NOT NULL,
	`bible_reference` varchar(255) NOT NULL,
	`explanation` text NOT NULL,
	`reflection` text NOT NULL,
	`weekly_challenge` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weekly_studies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `daily_devotionals` ADD CONSTRAINT `daily_devotionals_plan_id_discipleship_plans_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `discipleship_plans`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `discipleship_plans` ADD CONSTRAINT `discipleship_plans_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_notes` ADD CONSTRAINT `user_notes_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_notes` ADD CONSTRAINT `user_notes_plan_id_discipleship_plans_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `discipleship_plans`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_notes` ADD CONSTRAINT `user_notes_study_id_weekly_studies_id_fk` FOREIGN KEY (`study_id`) REFERENCES `weekly_studies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_profiles` ADD CONSTRAINT `user_profiles_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_progress` ADD CONSTRAINT `user_progress_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_progress` ADD CONSTRAINT `user_progress_plan_id_discipleship_plans_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `discipleship_plans`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_progress` ADD CONSTRAINT `user_progress_study_id_weekly_studies_id_fk` FOREIGN KEY (`study_id`) REFERENCES `weekly_studies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_progress` ADD CONSTRAINT `user_progress_devotional_id_daily_devotionals_id_fk` FOREIGN KEY (`devotional_id`) REFERENCES `daily_devotionals`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_settings` ADD CONSTRAINT `user_settings_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `weekly_studies` ADD CONSTRAINT `weekly_studies_plan_id_discipleship_plans_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `discipleship_plans`(`id`) ON DELETE cascade ON UPDATE no action;