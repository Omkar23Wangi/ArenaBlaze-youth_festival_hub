# ARENA BLAZE: The Ultimate Youth Festival Hub

![ArenaBlaze Cover](https://img.shields.io/badge/ARENA-BLAZE-FF0000?style=for-the-badge&logo=riot-games&logoColor=white)
![Build Status](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Database](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Payment](https://img.shields.io/badge/Razorpay-Integrated-022651?style=for-the-badge&logo=razorpay)

## Developed by Omkar M. VeershaivWangi

**ArenaBlaze** is a high-octane, "Dark-Neon" management platform designed to streamline Youth Festivals. From dynamic event registrations to real-time administrative control, ArenaBlaze provides a seamless, premium experience for both participants and event organizers.

---

## ⚡ Core Engine Features

### 🎮 Participant (College) Experience
*   **Neon Dashboard**: A futuristic interface to browse & track events.
*   **Dynamic Registration**: Adaptive forms supporting solo and group participation.
*   **Secure Auth**: OTP-verified registration and JWT-secured sessions.
*   **Instant Receipts**: Automated premium PDF receipt generation.
*   **Live Scheduling**: Real-time updates on event timing, venue, and reporting slots.
*   **Razorpay Integration**: Professional, secure payment portal for event fees.

### �️ Administrative Command Center
*   **Advanced Analytics**: Visual summary of revenue, participation, and voting stats.
*   **Conflict Detection**: Intelligent scheduling that prevents venue/time overlaps.
*   **Admin-only Control**: Managing event deadlines, fees, and registration approval.
*   **Promotion Pipeline**: Automated promotion of District level winners to State level.
*   **Secure Auth (Cloud-Sync)**: Admin credentials migrated from local files to MongoDB with Bcrypt hashing.
*   **User Management**: Global blocking/unblocking system for participants.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router & Pages) |
| **Frontend** | React 19 + Framer Motion (Animations) |
| **Styling** | Custom Vanilla CSS + Glassmorphism |
| **Database** | MongoDB Atlas (Cloud) |
| **Auth** | JWT (Stateless) + Bcrypt Utility |
| **Storage** | Cloudinary (ID Proof Assets) |
| **Mailing** | Dedicated Nodemailer SMTP Pipeline |

---


## 🎨 Visual Identity
The platform uses a **Cyber-Premium** palette:
-   **Neon Yellow**: `#DFFF00` (Energy/Action)
-   **Deep Void**: `#0a0a0a` (Stability/Premium)
-   **Neon Red**: `#FF0000` (Critial/High Impact)

---

## 📁 System Architecture
```text
ArenaBlaze/
├── components/     # High-impact UI components (Neon buttons, Glitch headers)
├── pages/          # Next.js Page & API Routing
├── models/         # Mongoose Schemas (Admin, User, EventRegistration)
├── context/        # Global State Management (Toast, Auth)
├── utils/          # PDF Generators, Date Formatters, Email logic
└── public/         # Professional Favicons & Static Assets
```

---

**© 2026 Arena Blaze. All Rights Reserved.**  
*Fueling the fire of youth creativity.*
