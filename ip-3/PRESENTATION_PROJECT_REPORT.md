# Project Report for Presentation

## 1. Project Title
**Smart Waste Segregation Monitoring System (Frontend-Only Prototype)**

## 2. Team and Academic Context
- Program: B.Tech / Undergraduate
- Domain: Smart Campus, Sustainability, Waste Management
- Project Type: Web application prototype

## 3. Abstract
The Smart Waste Segregation Monitoring System is a browser-based web application designed to improve waste collection practices in college campuses. The system allows users to log waste data by location and category, monitor fill levels of bins, generate alerts for near-full/full bins, and visualize waste trends through charts.  
This version is implemented without a backend server. All data is stored locally in the browser using `localStorage`, making it easy to run, demo, and evaluate without deployment complexity.

## 4. Problem Statement
Campus waste collection is often manual and schedule-based, which causes:
- Bin overflows before collection time
- Inefficient staff movement and effort
- Poor segregation tracking by waste category
- Lack of actionable data for administration

## 5. Objectives
- Digitize waste entry and monitoring for campus bins
- Track waste by category (Bio-degradable, Plastic, Paper, Metal)
- Provide alerting when bins become nearly full or full
- Offer an admin capability to add/manage bins
- Present summary insights using visual charts
- Maintain persistence without backend infrastructure

## 6. Scope of the Current Prototype
### Included
- Login with role-based behavior (Admin/Staff)
- Bin status overview
- Waste record logging
- Alert generation logic
- Recent activity table
- Category-wise chart visualization (Chart.js)
- Local data persistence (`localStorage`)
- Data backup utilities (Export/Import JSON, Reset)

### Not Included
- Cloud database
- Multi-device synchronization
- Real-time IoT sensor integration
- Notification channels (SMS/Email/Push)

## 7. Technology Stack
- HTML5
- CSS3
- JavaScript (Vanilla)
- Chart.js (for dashboard chart)
- Browser `localStorage` (for persistence)

## 8. System Architecture (Current)
This project follows a **single-tier client-side architecture**:

1. User interacts with web pages (`index.html`, `dashboard.html`)
2. JavaScript handles validation, business rules, and UI updates
3. Data is stored and retrieved from browser `localStorage`

No backend server or external database is used in this version.

## 9. Functional Modules
### 9.1 Authentication Module
- Checks credentials from locally stored users list
- Stores active session user in `localStorage` (`user` key)
- Redirects unauthorized users to login page

### 9.2 Bin Management Module (Admin)
- Add new bin location and capacity
- Update bin list dynamically on dashboard

### 9.3 Waste Logging Module
- Select bin, category, and weight
- Validate user input
- Save record with timestamp and user reference

### 9.4 Alert Engine
- If fill reaches 80%: status becomes `Nearly Full`
- If fill reaches/exceeds capacity: status becomes `Full` and unread alert is generated

### 9.5 Visualization and Reporting
- Pie chart of waste by category
- Recent activity table of last records
- Active alerts panel

### 9.6 Backup and Restore Module
- Export all stored data as JSON file
- Import JSON to restore previous state
- Reset local bins/logs/alerts for clean demos

## 10. Data Model (Local Storage Keys)
- `wm_users`
- `wm_bins`
- `wm_records`
- `wm_alerts`
- `user` (current logged-in session)

## 11. Demo Flow for Presentation
1. Open login page and sign in as Admin
2. Show dashboard with bins, chart, alerts, and recent activity
3. Add a new bin (Admin feature)
4. Log waste entry and show status change
5. Trigger a full bin and show alert creation
6. Logout and login again to prove data persistence
7. Export backup JSON and optionally import it back

## 12. Key Outcomes
- Built a complete waste-monitoring workflow without backend dependency
- Demonstrated role-based operations and alert-driven monitoring
- Achieved persistent data in browser for practical demonstrations
- Improved visibility into waste trends through chart and logs

## 13. Limitations
- Data is browser-specific (not shared across devices automatically)
- Clearing browser storage removes data unless exported
- Security is limited for production usage (client-side authentication)
- Scalability is limited compared to server-database architecture

## 14. Future Enhancements
- Add backend API (Node.js/Express or similar)
- Use database (MySQL/PostgreSQL/SQLite) for centralized persistence
- Integrate IoT sensors for automatic bin fill updates
- Add route optimization for collection staff
- Add advanced analytics dashboard and monthly reporting
- Implement secure authentication and role management

## 15. Conclusion
The project successfully demonstrates a practical, low-cost smart waste monitoring solution for campus use. The frontend-only architecture makes the system easy to deploy and present while proving the core concept: data-driven waste segregation and collection management. The prototype is a strong base for future full-stack and IoT-enabled expansion.
