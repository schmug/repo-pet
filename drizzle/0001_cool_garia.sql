CREATE TABLE `petRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`owner` varchar(255) NOT NULL,
	`repo` varchar(255) NOT NULL,
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `petRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `repoCaches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`owner` varchar(255) NOT NULL,
	`repo` varchar(255) NOT NULL,
	`stars` int DEFAULT 0,
	`forks` int DEFAULT 0,
	`openIssues` int DEFAULT 0,
	`primaryLanguage` varchar(100),
	`healthScore` int DEFAULT 0,
	`happinessScore` int DEFAULT 0,
	`commitCount30d` int DEFAULT 0,
	`contributorCount` int DEFAULT 0,
	`issueCloseRate` int DEFAULT 0,
	`prMergeRate` int DEFAULT 0,
	`lastCommitDays` int DEFAULT 0,
	`cachedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `repoCaches_id` PRIMARY KEY(`id`)
);
