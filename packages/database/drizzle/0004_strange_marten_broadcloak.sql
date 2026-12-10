CREATE TABLE "slack_connections" (
	"userId" text PRIMARY KEY NOT NULL,
	"webhookUrl" text NOT NULL,
	"channel" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
