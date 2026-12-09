# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Outbound sales and growth teams who run cold-email campaigns as a daily job. They upload lead lists (CSV/text), write one subject and body, and schedule it to go out over hours, within per-sender hourly limits. They come back to check what is queued, what went out, and what failed.

## Product Purpose

ReachBox is an email scheduler: it accepts send requests, schedules each email for an exact time, sends it through SMTP (Ethereal in this build), and survives restarts without losing or duplicating sends. Success for the user: a campaign scheduled once goes out on time, at a safe pace, and they can see its state at a glance.

## Positioning

A small, honest slice of what ReachInbox does under the hood: reliable scheduling at scale with throttling (minimum delay between sends, hourly caps per sender) and no duplicate sends.

## Operating Context

- Built as a take-home assignment for ReachInbox. Reviewers evaluate it as a real product.
- Open-source project; contributors set it up locally with Docker only.
- Current phase: a clickable prototype (Figma-style). Pages are wired by navigation only; no API or auth calls, and all data is mock.

## Capabilities and Constraints

- Surfaces: landing page, login (Google only), dashboard with Scheduled and Sent views, compose editor, email table with star toggle, debounced search.
- Compose fields: subject, body, lead file upload with detected address count, start time, delay between emails, hourly limit.
- Email statuses: scheduled, sending, sent, failed.
- Stack: React 19, Vite, Tailwind CSS 4, TanStack Query/Router, TypeScript 7.
- Icons: Hugeicons. Logo: generated with boring-avatars.

## Brand Commitments

- Name: ReachBox.
- Logo built with boring-avatars; icon library Hugeicons (user's choice, binding).

## Evidence on Hand

No real customers, testimonials, metrics, or pricing exist. Do not fabricate any. Mock emails in the prototype are clearly sample data.

## Product Principles

1. Time is the product: every email row shows when it goes or went out.
2. Pace over blast: throttling and hourly limits are a feature to surface, not hide.
3. Never lose, never duplicate: state shown to the user must be trustworthy.
4. Fast to scan: users check queues repeatedly; density and clarity beat decoration.

## Visual Direction (confirmed)

- Clean, neutral grayscale SaaS wireframe with one accent colour, in the spirit of Linear and Notion; their craft level is the bar. Standard sidebar + table app layout. Chosen deliberately over more distinctive directions.
