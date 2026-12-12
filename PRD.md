# PRD — Time-Based Goals & Personal Productivity Platform

**Working Product Name:** TBD  
**Document Type:** Product Requirements Document (PRD)  
**Version:** 1.0  
**Date:** November 13, 2026  
**Initial Platform:** Web Application  
**Future Platforms:** iOS, Android, macOS, Windows, Linux  
**Mobile Technology:** Flutter  
**Product Category:** Personal Productivity / Time Tracking / Goal Tracking

---

# 1. Product Overview

## 1.1 Product Vision

Build a modern, minimalist, and visually engaging personal productivity platform that helps people understand, manage, and improve how they spend their time.

The central idea is simple:

**If you want to make progress in something, allocate time to it, track that time, and measure your consistency.**

Unlike conventional time trackers that primarily focus on recording work hours, this product combines hierarchical organization, time tracking, time-based goals, habit tracking, and powerful analytics into one cohesive system.

Users should be able to organize virtually every aspect of their lives, from professional work and startup projects to education, hobbies, personal development, and everyday activities.

They can then assign time-based goals at any level of their organizational hierarchy and track their actual time investment against those goals.

The application should answer questions such as:

- How much time did I spend working on my startup this week?
- Which of my projects received the most attention this month?
- Am I consistently investing time in learning?
- How much time am I actually spending on my priorities?
- Am I meeting my weekly goals?
- How has my time allocation changed over the last six months?
- Am I neglecting an important area of my life?

The product should make time investment visible, measurable, and actionable.

## 1.2 Core Product Philosophy

The application should be built around five principles:

1. **Time is the fundamental unit of progress.** Measure actual time investment rather than relying exclusively on task completion or subjective productivity scores.
2. **Flexible organization.** Users define their own hierarchy instead of being forced into predefined organizational structures.
3. **Independent goals.** Goals can exist at any level and should not be mathematically dependent on their children or parents.
4. **Insight over data collection.** Recording time should be effortless, while analytics should help users understand what their time actually means.
5. **Minimal friction.** The application should be welcoming and easy to use, even when the underlying organizational system is sophisticated.

## 1.3 Target Audience

Primary users:

- Indie hackers and startup founders.
- Software developers and freelancers.
- Students and self-learners.
- Professionals managing multiple responsibilities.
- People pursuing multiple personal projects.
- Individuals interested in habit formation and personal development.
- People who want to understand where their time goes.

The MVP is designed for individual users, not teams or organizations.

---

# 2. Core Product Structure

## 2.1 Flexible Hierarchical Organization

This is one of the most important parts of the product.

Users should be able to create an unlimited-depth hierarchy of items.

There should be no mandatory organizational structure such as:

Life → Areas → Projects → Tasks.

Instead, users can create any structure that makes sense to them.

For example:

My Workspace
- Work
  - Freelancing
    - Client A
    - Client B
  - Job Search
  - Professional Development
- Startup Work
  - Habit Tracker
  - Time Tracking App
  - House Rental App
    - Research
    - Development
    - Marketing
- Study
  - Competitive Programming
  - Software Engineering
  - Business & Entrepreneurship
- Personal
  - Reading
  - Fitness
  - Other Hobbies

Another user might organize their workspace entirely differently.

### Item Types

Every item should optionally have a type:

- **Area:** A broad category or domain.
- **Project:** A specific initiative or undertaking.
- **Custom:** A user-defined or otherwise unclassified item.

The type is primarily organizational metadata. It should not impose rigid functional restrictions.

For example, users should be able to:

- Create a Project inside another Project.
- Create an Area inside another Area.
- Create Custom items at any level.
- Change an item's type at any time.
- Leave an item unclassified.

### Hierarchy Requirements

- Unlimited nesting depth from a product perspective.
- Create, rename, edit, archive, delete, and reorder items.
- Move items between parents using a simple interaction.
- Expand and collapse hierarchy branches.
- Display parent-child relationships.
- Display aggregated tracked time for parent items.
- Allow direct time tracking on any item, regardless of its type.
- Allow goals to be attached to any item.
- Support searching and navigating deep hierarchies.
- Preserve historical time records when items are moved or archived.

The hierarchy should feel like a combination of a well-designed folder system and a personal project management workspace.

## 2.2 Workspace

Each user starts with one personal workspace.

The workspace contains all their organizational items, goals, time records, and analytics.

MVP requirements:

- One workspace per user.
- Workspace name and optional icon.
- Personal workspace overview.
- Customizable organization structure.
- User-level preferences.

Multiple workspaces can be considered for a later version.

---

# 3. Time Tracking System

Time tracking is the primary input mechanism of the product.

The system should make recording time extremely easy.

## 3.1 Timer

Users should be able to start a timer against any organizational item.

Core functionality:

- Start timer.
- Pause timer.
- Resume timer.
- Stop timer.
- Display elapsed time in real time.
- Associate a timer with an item.
- Add an optional session description.
- Edit session details.
- Save completed sessions.
- Display active timer status globally.

### Timer Experience

The timer should be accessible from multiple places:

- Global application header.
- Workspace dashboard.
- Individual item pages.
- Search or quick-action interface.
- Context menus in the hierarchy.

Starting a timer should require as few interactions as possible.

### Active Timer Rules

For the MVP:

- One active timer per user.
- Starting another timer while one is running should prompt the user to stop or switch from the existing timer.
- Switching timers should preserve the previous session.
- Pausing should exclude paused duration from tracked time.
- Timer state should persist across page refreshes and browser restarts.
- Timer duration should be calculated from timestamps, not browser interval counters.
- The backend should remain authoritative for session timing.

The interface should remain accurate even if the user closes their browser.

## 3.2 Manual Time Entry

Users must be able to record time without using the timer.

Manual entry fields:

- Organizational item.
- Date.
- Start time (optional).
- End time (optional).
- Duration.
- Description (optional).

Users should be able to enter time retrospectively.

Examples:

- Add 1 hour of programming yesterday.
- Record 45 minutes of reading this morning.
- Add 2 hours to a startup project last Saturday.

Validation should prevent invalid or negative durations.

## 3.3 Pomodoro Timer

Include an optional Pomodoro mode.

Configurable settings:

- Work duration.
- Short break duration.
- Long break duration.
- Number of sessions before a long break.
- Automatic break transitions.
- Sound notifications.

Users can associate Pomodoro sessions with an organizational item.

Only actual work periods should count toward time-based goals by default. Breaks should not count unless the user explicitly changes the relevant tracking settings.

Pomodoro should be an optional mode, not the default time-tracking experience.

## 3.4 Time Entries and Sessions

Every recorded time period should become a time session.

A session should contain:

- Unique ID.
- User ID.
- Associated organizational item.
- Start timestamp.
- End timestamp.
- Duration.
- Session description.
- Entry method (timer, manual, Pomodoro).
- Created timestamp.
- Updated timestamp.

Users should be able to edit, delete, and review historical sessions.

## 3.5 Time Attribution

A session is directly assigned to exactly one organizational item.

Time spent on a child item should automatically contribute to the aggregated tracked time of its ancestors.

Example:

Startup Work — 10 hours
- Habit Tracker — 3 hours
- Time Tracking App — 4 hours
- House Rental App — 3 hours

The parent displays 10 hours, without requiring the user to manually enter that time.

Important: Aggregated time must never be double-counted.

If a session is recorded directly against Startup Work, it should count toward Startup Work's total, but it should not be artificially distributed among its children.

---

# 4. Goals and Habit Tracking

This is the product's defining feature.

The goal system should be built around time investment rather than conventional binary habit completion.

## 4.1 Time-Based Goals

Users should be able to attach goals to any organizational item.

Examples:

Startup Work:
- 20 hours per week.

Habit Tracker:
- 8 hours per week.

Time Tracking App:
- 10 hours per week.

Competitive Programming:
- 1 hour per day.

Reading:
- 30 minutes per day.

Each goal contains:

- Goal name (optional; can default to item name).
- Associated organizational item.
- Target duration.
- Target period.
- Start date.
- Optional end date.
- Goal status.
- Optional reminder settings.

## 4.2 Goal Periods

Support:

- Daily.
- Weekly.
- Monthly.
- Custom date ranges.
- Recurring schedules.

Users should be able to define their own targets.

Examples:

- 2 hours every day.
- 15 hours every week.
- 60 hours every month.
- 10 hours over the next 14 days.
- 100 hours between January and March.

For recurring goals, users should be able to configure the period start day and timezone-aware calendar boundaries.

## 4.3 Independent Nested Goals

This requirement is particularly important.

Goals at different hierarchy levels must be completely independent.

Consider this example:

Startup Work:
- Parent target: 5 hours/week.

Children:
- Habit Tracker: 1 hour/week.
- Time Tracking App: 1 hour/week.
- House Rental App: 1 hour/week.

The child goals total 3 hours, while the parent goal is 5 hours.

This is perfectly valid.

Another example:

Startup Work:
- Parent target: 4 hours/week.

Children:
- Habit Tracker: 2 hours/week.
- Time Tracking App: 2 hours/week.
- House Rental App: 2 hours/week.

The child goals total 6 hours.

This is also perfectly valid.

### Goal Independence Rules

- Parent targets must not automatically change when child targets change.
- Child targets must not automatically change when parent targets change.
- Child targets do not need to sum to the parent target.
- A parent goal measures the total tracked time attributed to that parent and its descendants.
- A child goal measures the tracked time attributed to that child and its descendants.
- The same recorded session may contribute to multiple applicable goals at different hierarchy levels.
- This contribution is intentional, not double-counting within an individual goal.

Example:

A user spends 2 hours on Habit Tracker.

Those 2 hours contribute to:
- Habit Tracker's goal.
- Startup Work's goal.
- My Workspace's total tracked time, if displayed.

However, the 2 hours must only be counted once in any single aggregate.

## 4.4 Goal Progress

Every goal should have a visual progress indicator.

Display:

- Target duration.
- Actual tracked duration.
- Remaining duration.
- Percentage completed.
- Time remaining in the current period.
- Progress status.

Example:

**Competitive Programming**

Target: 7 hours/week  
Actual: 4h 30m  
Remaining: 2h 30m  
Progress: 64%

Visual representation:

- Progress bar.
- Percentage.
- Current period label.
- Optional pace indicator.

Goal status categories:

- Not started.
- In progress.
- On track.
- At risk.
- Completed.
- Exceeded.
- Missed.

Status should be calculated using elapsed period time and actual progress, with clear rules that avoid misleading users early in a period.

## 4.5 Goal Scheduling

Allow users to specify which days a recurring goal applies to.

Examples:

- Study 1 hour Monday–Friday.
- Exercise 30 minutes every day.
- Work on a startup for 3 hours on weekends.

Support:

- Every day.
- Selected weekdays.
- Weekends.
- Custom schedules.

This is important because a weekly goal should not always imply equal daily distribution.

## 4.6 Habit Tracking

Habits should be represented as recurring time-based goals.

Examples:

- Read for 30 minutes daily.
- Practice programming for 1 hour daily.
- Work on a personal project for 5 hours weekly.

Habit-specific functionality:

- Current streak.
- Longest streak.
- Daily completion status.
- Weekly consistency.
- Missed days.
- Historical completion calendar.
- Habit-specific analytics.

A habit should count as completed when the required duration is reached within its defined period.

For example, a daily reading habit with a 30-minute target is completed after accumulating 30 minutes of eligible reading time that day.

### Partial Completion

The system should recognize partial progress.

Example:

Daily reading target: 30 minutes.

- 10 minutes: 33% complete.
- 20 minutes: 67% complete.
- 30 minutes: Completed.

Avoid treating a partially completed habit as completely failed without showing the effort invested.

### Streak Rules

- Daily habits: Consecutive qualifying days.
- Weekly habits: Consecutive qualifying weeks.
- Custom recurring habits: Consecutive qualifying periods.
- Longest streak should be retained historically.
- Users should be able to view their streak history.

Grace days, streak freezes, and manual completion overrides can be considered optional future features.

---

# 5. Dashboard and Home Experience

The dashboard is the user's central productivity overview.

It should provide immediate answers to:

- How am I doing today?
- What should I work on?
- Am I meeting my goals?
- Where is my time going?

## 5.1 Dashboard Components

### A. Welcome Section

- Personalized greeting.
- Current date.
- Daily overview.
- Quick-start timer action.

### B. Today's Time

Display:

- Total tracked time today.
- Daily target, if configured.
- Progress indicator.
- Comparison with previous days.

### C. Active Timer

Display:

- Current item.
- Running duration.
- Pause/resume.
- Stop action.
- Session description.

### D. Today's Goals

Show relevant daily goals.

Each goal should display:

- Item name.
- Target.
- Actual duration.
- Progress percentage.

### E. Weekly Overview

Display:

- Weekly tracked hours.
- Weekly target.
- Goal completion.
- Daily breakdown.
- Comparison with the previous week.

### F. Areas and Projects Overview

Display top-level organizational items and their:

- Total tracked time.
- Goal progress.
- Recent activity.
- Quick timer action.

### G. Recent Sessions

Show recent time entries with the ability to:

- Edit.
- Delete.
- Navigate to associated item.
- Review session details.

### H. Quick Actions

- Start tracking.
- Add manual time.
- Create an item.
- Create a goal.
- View analytics.

The dashboard should be customizable in a later iteration, allowing users to rearrange or hide widgets.

---

# 6. Analytics and Insights

Analytics is a first-class product feature, not an optional secondary screen.

The application should turn recorded time into useful information about personal productivity and consistency.

## 6.1 Analytics Overview

Provide dedicated analytics pages with multiple time ranges:

- Today.
- Yesterday.
- This week.
- Last week.
- This month.
- Last month.
- This year.
- Last year.
- Custom date range.
- All time.

## 6.2 Time Distribution

Show how the user distributes time across their hierarchy.

Visualizations:

- Donut charts.
- Pie charts.
- Horizontal bar charts.
- Stacked bar charts.
- Treemaps (future enhancement).

Examples:

- Work: 40%.
- Startup Work: 35%.
- Study: 20%.
- Personal: 5%.

Users should be able to drill down from parent items into child items.

## 6.3 Time Trends

Provide:

- Daily tracked time.
- Weekly tracked time.
- Monthly tracked time.
- Historical time trends.
- Rolling averages.
- Comparison against previous periods.

Charts should support selecting a specific item or viewing the entire workspace.

## 6.4 Goal Analytics

Display:

- Overall goal completion rate.
- Goal completion history.
- Successful versus missed periods.
- Average completion percentage.
- Goals consistently exceeded.
- Goals frequently missed.
- Time remaining to meet active targets.

## 6.5 Habit Analytics

Display:

- Current streak.
- Longest streak.
- Habit consistency percentage.
- Completed periods.
- Missed periods.
- Historical heatmap.
- Average time invested per period.

## 6.6 Productivity Patterns

Help users identify patterns in their behavior.

Examples:

- Most productive days of the week.
- Average tracked time per weekday.
- Most frequently worked-on projects.
- Projects receiving less attention than expected.
- Changes in time allocation over time.
- Time investment by hour of day.

## 6.7 Project Analytics

Each organizational item should have its own analytics view.

Display:

- Total time invested.
- Time invested during the selected period.
- Goal progress.
- Session history.
- Time trends.
- Child-item breakdown.
- Historical consistency.

## 6.8 Comparisons

Users should be able to compare:

- This week versus last week.
- This month versus last month.
- Different projects.
- Different areas.
- Actual time versus target time.
- Current and previous periods.

## 6.9 Analytics Interaction

Charts should be interactive.

- Hover to reveal exact values.
- Click chart segments to drill down.
- Change time ranges.
- Filter by organizational item.
- Compare selected items.
- View detailed session records behind aggregated figures.

All analytics must use consistent time attribution rules to avoid discrepancies between the dashboard, goals, and reports.

---

# 7. Organizational Item Details Page

Every item should have its own dedicated detail page.

This page should be contextual to the selected item.

## Components

1. Item name and type.
2. Parent breadcrumb navigation.
3. Description.
4. Current timer action.
5. Time tracked today.
6. Time tracked this week.
7. Active goals.
8. Goal progress.
9. Child items.
10. Recent sessions.
11. Time distribution.
12. Historical analytics.

### Item Actions

- Edit details.
- Change type.
- Move to another parent.
- Add child item.
- Add goal.
- Start timer.
- Add manual time.
- Archive.
- Delete.

The page should remain useful whether the item is a broad area or a deeply nested project.

---

# 8. Information Architecture and Navigation

The navigation should be simple and predictable.

## Primary Navigation

**Sidebar:**

1. Home
2. My Workspace
3. Goals & Habits
4. Analytics
5. Time History
6. Settings

### My Workspace

A hierarchical tree view of all organizational items.

Users should be able to expand and collapse branches.

### Goals & Habits

A centralized place to see:

- All active goals.
- Daily goals.
- Weekly goals.
- Monthly goals.
- Custom-period goals.
- Habit streaks.
- Completed and missed periods.

Filtering and sorting should be available.

### Analytics

A comprehensive analytics dashboard.

### Time History

A chronological record of all time sessions.

Views:

- List view.
- Calendar view.
- Daily timeline.

### Settings

- Profile.
- Workspace settings.
- Appearance.
- Timer preferences.
- Goal preferences.
- Notifications.
- Timezone.
- Data export.
- Account management.

---

# 9. Key User Flows

User flows should be carefully designed to minimize friction.

## Flow 1: First-Time Onboarding

1. User signs up.
2. User is welcomed into the application.
3. User enters their workspace name or accepts a default.
4. User creates their first organizational item.
5. User optionally creates a child item.
6. User optionally sets a time-based goal.
7. User sees their dashboard.
8. User is encouraged to start their first timer.

The onboarding should be lightweight.

Do not force users to build a complete hierarchy before using the application.

Provide sample suggestions without prepopulating an overly complicated workspace.

## Flow 2: Creating an Organizational Item

1. User navigates to My Workspace.
2. Clicks Add Item.
3. Enters the item name.
4. Optionally selects Area, Project, or Custom.
5. Selects a parent item, if applicable.
6. Optionally enters a description.
7. Saves.

The item should appear immediately in the hierarchy.

Users should also be able to create child items directly from a parent's context menu.

## Flow 3: Starting a Timer

1. User selects an item.
2. Clicks Start Timer.
3. Timer begins immediately.
4. Global timer indicator appears.
5. User can navigate elsewhere.
6. User pauses, resumes, or stops the timer.
7. Completed session is saved.

The application should not require the user to remain on the timer screen.

## Flow 4: Creating Nested Goals

1. User opens an organizational item.
2. Selects Add Goal.
3. Defines a duration target.
4. Selects a recurring period.
5. Configures the schedule.
6. Saves.

The goal becomes visible on the item page and in the centralized Goals section.

The same process should work independently for parent and child items.

## Flow 5: Reviewing Progress

1. User opens Goals & Habits.
2. Selects a goal.
3. Views its current progress.
4. Reviews historical periods.
5. Checks consistency and streaks.
6. Navigates to the associated item.
7. Reviews relevant time sessions.

## Flow 6: Reviewing Analytics

1. User opens Analytics.
2. Selects a time range.
3. Views total time investment.
4. Reviews distribution across areas.
5. Drills into individual projects.
6. Compares periods.
7. Opens specific sessions for additional context.

## Flow 7: Manual Time Entry

1. User selects Add Time.
2. Chooses an organizational item.
3. Selects the date.
4. Enters a duration or start/end time.
5. Adds an optional description.
6. Saves.
7. Relevant parent aggregates and goals update automatically.

---

# 10. Design Requirements

## 10.1 Design Direction

The application should feel:

- Minimalist.
- Modern.
- Vibrant.
- Welcoming.
- Friendly.
- Professional.
- Polished.
- Calm rather than overwhelming.

It should look like a premium productivity application, not an enterprise time-sheet system.

The interface should prioritize clarity, visual hierarchy, and excellent spacing.

## 10.2 Visual Language

Suggested direction:

- Light theme as the initial default.
- Dark theme as a supported alternative.
- Neutral backgrounds.
- Vibrant accent colors.
- Subtle shadows.
- Soft borders.
- Rounded corners.
- Beautiful charts.
- Carefully designed progress indicators.
- Clear typography.
- Consistent iconography.

Use color meaningfully to distinguish organizational items, goals, and categories.

Avoid excessive gradients, unnecessary decorations, and overly complicated dashboards.

## 10.3 Interaction Design

Prioritize:

- Quick actions.
- Inline editing.
- Drag-and-drop hierarchy management.
- Expandable navigation.
- Context menus.
- Keyboard shortcuts.
- Search and quick navigation.
- Smooth transitions.
- Clear empty states.
- Helpful confirmation dialogs.

The interface should be intuitive enough that a new user can understand it without reading documentation.

## 10.4 Responsive Design

The web application must support:

- Desktop.
- Laptop.
- Tablet.
- Mobile browser.

Desktop is the primary design target.

Mobile web should remain usable, with responsive navigation and accessible timer controls.

---

# 11. Search and Quick Actions

Users may eventually have hundreds of organizational items and goals.

Searching must therefore be fast and useful.

Requirements:

- Global search.
- Search by item name.
- Search by description.
- Search time sessions.
- Search goals.
- Search across nested hierarchy.
- Keyboard-accessible navigation.

A global quick-action interface should allow users to:

- Start a timer.
- Stop a timer.
- Add time.
- Create an item.
- Create a goal.
- Navigate to a project.

A command-palette-style interaction is recommended.

---

# 12. Notifications and Reminders

MVP support should include basic in-app reminders.

Examples:

- Daily goal reminder.
- Weekly goal progress reminder.
- Reminder when no time has been tracked today.
- Goal completion notification.
- Streak milestone notification.

Users must be able to control notifications.

Browser notifications can be considered an optional enhancement.

Do not make reminders intrusive or turn the product into a notification-heavy habit app.

---

# 13. Data Model and Core Entities

The following is a proposed conceptual data model.

## 13.1 User

- id
- name
- email
- password_hash / authentication_provider
- timezone
- preferences
- created_at
- updated_at

## 13.2 Workspace

- id
- user_id
- name
- icon
- created_at
- updated_at

## 13.3 OrganizationalItem

- id
- workspace_id
- parent_id (nullable)
- name
- type (area, project, custom, or null)
- description
- icon
- color
- sort_order
- archived_at (nullable)
- created_at
- updated_at

The parent_id relationship allows unlimited nesting.

## 13.4 Goal

- id
- workspace_id
- item_id
- name
- target_duration
- period_type
- custom_period_configuration
- recurrence_configuration
- start_date
- end_date (nullable)
- status
- created_at
- updated_at

## 13.5 TimeSession

- id
- user_id
- workspace_id
- item_id
- start_time
- end_time
- duration
- description
- source (timer, manual, pomodoro)
- created_at
- updated_at

## 13.6 TimerState

- id
- user_id
- session_id
- status (running, paused, stopped)
- started_at
- paused_at
- accumulated_duration
- updated_at

Only one active timer should exist per user.

## 13.7 HabitPeriod / GoalPeriod

A logical period record used to calculate and preserve historical progress.

- id
- goal_id
- period_start
- period_end
- target_duration
- actual_duration
- completion_percentage
- status

Period results should be reproducible from underlying time sessions. Cached values can be used for performance.

---

# 14. Technical and Platform Requirements

## 14.1 MVP Platform

The first release will be a web application.

The application should be designed with future cross-platform compatibility in mind.

### Future Platforms

- Android: Flutter.
- iOS: Flutter.
- macOS: Desktop application.
- Windows: Desktop application.
- Linux: Desktop application.

These are future development phases, not MVP requirements.

## 14.2 Architecture Considerations

Recommended architecture:

- Web frontend: React / Next.js with TypeScript.
- Backend: API-based architecture.
- Database: PostgreSQL.
- Authentication: Secure authentication provider or implementation.
- Data synchronization: Server-authoritative persistence.
- Charts: A suitable interactive charting library.
- UI: Component-based design system.

These are implementation recommendations, not mandatory technology constraints.

The backend should expose reusable APIs so future mobile and desktop clients can use the same business logic.

## 14.3 Time Accuracy

Time tracking must be reliable.

Requirements:

- Store timestamps consistently, preferably in UTC.
- Display dates and times using the user's timezone.
- Calculate recurring goal periods using the configured timezone.
- Handle daylight saving time where applicable.
- Preserve timer state after refreshes and restarts.
- Prevent duplicate sessions.
- Handle network interruptions gracefully.
- Ensure calculations use actual elapsed time.

## 14.4 Performance

- Fast initial application load.
- Responsive navigation.
- Efficient hierarchical queries.
- Efficient analytics aggregation.
- Pagination for long session histories.
- No unnecessary full-page reloads.
- Optimized chart rendering.

---

# 15. Edge Cases and Business Rules

The following cases must be explicitly addressed.

### Hierarchy

- Moving an item should update its new ancestor relationships.
- Moving an item must not change its historical time sessions.
- Deleting an item should require confirmation.
- Deleting a parent must not silently destroy historical records belonging to its descendants.
- Archived items should remain available in historical analytics.

### Time Tracking

- Prevent multiple simultaneous active timers.
- Prevent negative-duration sessions.
- Handle manual entries crossing midnight.
- Handle sessions edited after completion.
- Handle browser closure while a timer is running.
- Prevent overlapping or duplicate timer records.

### Goals

- Parent and child goals are independent.
- Goals can exist without child goals.
- Child goals can exist without parent goals.
- Changing a goal target should not rewrite previous periods.
- Completed historical periods should retain their historical target.
- Changing an item's parent should affect current and future aggregation according to a clearly defined policy, without rewriting the original session attribution.

### Habits

- Partial completion must be visible.
- Missed periods should be distinguishable from periods with no recorded data.
- Streak calculations must respect the goal's configured schedule.
- Timezone changes must not silently corrupt historical streaks.

### Analytics

- Aggregated time must not be double-counted.
- Filtering must be consistent across all reports.
- Empty periods should display meaningful empty states.
- Historical reports should remain available after items are archived.

---

# 16. MVP Scope and Prioritization

The MVP should deliver the complete fundamental product experience without becoming unnecessarily complicated.

## P0 — Essential MVP Features

1. User authentication.
2. Personal workspace.
3. Unlimited-depth hierarchical organization.
4. Area / Project / Custom item types.
5. Create, edit, move, archive, and delete items.
6. Timer functionality.
7. Pause, resume, and stop.
8. Manual time entry.
9. Session history.
10. Time-based goals.
11. Daily, weekly, monthly, and custom targets.
12. Independent nested goals.
13. Parent-child time aggregation.
14. Habit tracking based on recurring time goals.
15. Goal progress indicators.
16. Basic dashboard.
17. Analytics dashboard.
18. Time distribution charts.
19. Daily, weekly, and monthly trends.
20. Item-specific analytics.
21. Responsive web interface.
22. Settings and timezone support.

## P1 — Important Enhancements

1. Pomodoro timer.
2. Habit streaks and historical heatmaps.
3. Advanced goal scheduling.
4. Calendar view.
5. Advanced comparison analytics.
6. Productivity patterns.
7. Global command palette.
8. Keyboard shortcuts.
9. In-app reminders.
10. Dashboard customization.
11. Data export.
12. Advanced filtering and search.

## P2 — Future Enhancements

1. Flutter mobile applications.
2. macOS application.
3. Windows application.
4. Linux application.
5. Cross-device timer synchronization.
6. Mobile widgets.
7. Native notifications.
8. Advanced productivity insights.
9. Calendar integrations.
10. Import/export integrations.
11. Multiple workspaces.
12. Optional AI-powered analytics and natural-language insights.

---

# 17. Explicitly Out of Scope

To maintain product focus, the following should not be part of the initial MVP:

- Team time tracking.
- Employee monitoring.
- Payroll management.
- Invoicing.
- Client billing.
- Project task management.
- Kanban boards.
- Complex project management workflows.
- Social networking.
- Public profiles.
- Team collaboration.
- AI chat assistant.

The product is about personal time investment, goals, and productivity.

It should not attempt to become a complete project management platform.

---

# 18. Success Metrics

The product should measure whether users consistently track time and make progress toward their goals.

## Activation

- Percentage of users who create their first organizational item.
- Percentage who create their first goal.
- Percentage who record their first time session.
- Time taken to complete onboarding.

## Engagement

- Daily active users.
- Weekly active users.
- Average tracked time per active user.
- Average number of sessions per user.
- Percentage of users tracking time on multiple days per week.

## Retention

- Day 1 retention.
- Day 7 retention.
- Day 30 retention.
- Weekly recurring usage.
- Percentage of users maintaining active goals.

## Core Product Metrics

- Percentage of users with at least one active goal.
- Average goals per user.
- Goal completion rate.
- Habit consistency rate.
- Percentage of sessions recorded using the timer versus manual entry.
- Analytics page engagement.

## North Star Metric

**Weekly Goal-Directed Time Tracked per Active User.**

This measures the amount of time users actively invest in their chosen priorities while engaging with the platform.

The objective is not simply to maximize tracked hours. It is to help users intentionally allocate time toward what matters to them.

---

# 19. Product Quality Standards

Before considering the MVP complete, the following must be true:

1. A user can create a deeply nested organizational structure without encountering artificial hierarchy restrictions.
2. A user can start and stop a timer from anywhere in the application.
3. A timer remains accurate after closing and reopening the browser.
4. Users can record time retrospectively.
5. Parent items correctly aggregate all descendant sessions.
6. Parent and child goals operate independently.
7. Goal progress updates correctly after time entries are created, edited, or deleted.
8. Historical analytics remain consistent.
9. Habit streaks respect configured schedules.
10. All major screens work responsively.
11. The interface is intuitive without requiring a tutorial.
12. Data is securely stored and users cannot access other users' private records.

---

# 20. Final Product Definition

The product is a personal productivity platform centered around the relationship between time, goals, and personal priorities.

Its defining experience is:

1. Organize your life into whatever structure makes sense to you.
2. Create projects and nested items.
3. Set time-based goals at any level.
4. Track the time you invest.
5. Automatically calculate progress across your hierarchy.
6. Understand your habits and consistency.
7. Analyze where your time goes.
8. Make better decisions about how to spend your future time.

The product should feel lightweight when recording time, powerful when managing goals, and insightful when reviewing analytics.

**The ultimate goal is to help users turn their intentions into measurable time investments, and those investments into meaningful long-term progress.**

---

# Appendix A — Important Product Design Decisions

These are recommended defaults for implementation, subject to refinement during detailed design.

| Decision | Recommended approach |
|---|---|
| Hierarchy | Unlimited nesting |
| Item types | Area, Project, Custom, optional |
| Timer | One active timer per user |
| Manual entries | Supported |
| Pomodoro | Supported, optional |
| Goals | Independent at every level |
| Parent goal calculation | Includes descendants |
| Child goal calculation | Includes its descendants |
| Habit completion | Based on time target |
| Goal periods | Daily, weekly, monthly, custom |
| Analytics | First-class functionality |
| Workspace | Single personal workspace initially |
| MVP platform | Responsive web |
| Future mobile | Flutter |
| Future desktop | macOS, Windows, Linux |

# Appendix B — Recommended Development Phases

**Phase 1: Foundation**
- Authentication.
- Workspace.
- Hierarchical item management.
- Database and API architecture.
- Core design system.

**Phase 2: Time Tracking**
- Timer.
- Manual entries.
- Session history.
- Timer persistence.
- Time aggregation.

**Phase 3: Goals and Habits**
- Goal creation.
- Recurring periods.
- Nested goal calculations.
- Progress indicators.
- Habit streaks.

**Phase 4: Analytics**
- Dashboard.
- Time distribution.
- Trends.
- Goal analytics.
- Item-specific reports.

**Phase 5: Product Polish**
- Responsive layouts.
- Search.
- Quick actions.
- Notifications.
- Performance optimization.
- Testing and launch.

**Phase 6: Cross-Platform Expansion**
- Flutter mobile apps.
- macOS, Windows, and Linux applications.
- Cross-device synchronization.
- Native platform integrations.

