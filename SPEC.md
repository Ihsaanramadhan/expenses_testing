# Expense Tracker - Fullstack Application Specification

## 1. Project Overview

- **Project Name**: Expense Tracker
- **Type**: Single Page Application (SPA)
- **Core Functionality**: Track personal expenses with categories, view history, generate reports
- **Target Users**: Individuals managing personal finances

## 2. Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: CSS Modules
- **Backend**: Supabase (PostgreSQL + REST API)
- **Deployment**: Vercel (frontend)

## 3. Database Schema

### Table: `expenses`

| Column     | Type      | Constraints          | Purpose                    |
|------------|-----------|---------------------|----------------------------|
| id         | UUID      | PRIMARY KEY         | Unique identifier          |
| created_at | TIMESTAMP | DEFAULT NOW()       | Automatic date/time       |
| amount     | NUMERIC   | NOT NULL            | Cost (supports decimals)  |
| category   | TEXT      | NOT NULL            | Label (Food, Shopping, Bills, Transport, Other) |
| note       | TEXT      | NULLABLE            | Optional description      |
| user_id    | TEXT      | NULLABLE            | User identification       |

## 4. UI/UX Specification

### Layout Structure

```
┌─────────────────────────────────────┐
│           HERO SECTION             │
│     Current Month's Total: $XXX    │
├─────────────────────────────────────┤
│           INPUT BAR                │
│  [Amount] [Category Pills] [Save]  │
├─────────────────────────────────────┤
│         EXPENSE FEED                │
│  Today                             │
│    - $50 Food                      │
│    - $30 Shopping                  │
│  Yesterday                         │
│    - $20 Bills                     │
│  Older                             │
│    - ...                           │
└─────────────────────────────────────┘
```

### Visual Design

**Color Palette:**
- Background: `#0f0f0f` (near black)
- Card Background: `#1a1a1a` (dark gray)
- Primary: `#10b981` (emerald green)
- Primary Hover: `#059669`
- Text Primary: `#f5f5f5` (off-white)
- Text Secondary: `#a3a3a3` (gray)
- Danger: `#ef4444` (red)
- Border: `#2a2a2a`

**Category Colors:**
- Food: `#f59e0b` (amber)
- Shopping: `#8b5cf6` (purple)
- Bills: `#ef4444` (red)
- Transport: `#3b82f6` (blue)
- Other: `#6b7280` (gray)

**Typography:**
- Font Family: `'DM Sans', sans-serif`
- Hero Total: 48px, bold
- Headings: 18px, semibold
- Body: 14px, regular
- Small: 12px

**Spacing:**
- Container max-width: 480px
- Section padding: 24px
- Element gap: 12px
- Border radius: 12px (cards), 8px (buttons/inputs)

### Components

**1. Hero Section**
- Displays current month total in large text
- Shows month name (e.g., "May 2026")
- Subtle gradient accent

**2. Input Bar**
- Amount input: numeric, placeholder "0.00"
- Category pills: selectable buttons (Food, Shopping, Bills, Transport, Other)
- Save button: primary color, disabled when invalid
- States: default, selected (category), disabled

**3. Expense List**
- Grouped by: Today, Yesterday, Older
- Each item shows: amount (colored by category), category name, note, delete icon
- Delete button appears on hover
- Smooth animation on add/remove

**4. Report Modal**
- Date range selector
- Download CSV button
- Summary stats

### Interactions

- **Add expense**: Enter amount → select category → click Save → animation + list updates
- **Delete expense**: Click delete icon → confirm → remove with animation
- **Category selection**: Click pill → visual feedback (border/glow)
- **Load more**: Scroll to load older expenses (paginated)

## 5. API Endpoints

Using Supabase REST API:

- `GET /expenses` - List all expenses (with pagination)
- `POST /expenses` - Create expense
- `DELETE /expenses/{id}` - Delete expense

## 6. Functionality

### Core Features

1. **Add Expense**
   - Validate: amount > 0, category selected
   - Send to Supabase
   - Update UI on success

2. **View Expenses**
   - Group by date
   - Show current month total in hero
   - Paginated (20 items per load)

3. **Delete Expense**
   - One-click delete
   - Optimistic UI update

4. **Reports**
   - Select date range
   - Download CSV
   - Show summary (total, by category)

### Edge Cases

- Empty state: Show friendly message
- Network error: Show retry option
- Invalid amount: Disable save button

## 7. Acceptance Criteria

- [ ] Hero shows current month total
- [ ] Can add expense with amount + category
- [ ] Expenses grouped by Today/Yesterday/Older
- [ ] Can delete expense
- [ ] Smooth animations
- [ ] Works on mobile (responsive)
- [ ] Report download works