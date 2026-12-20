
# 🎅 SantaVerse
### Secret Santa, minus the chaos.

SantaVerse is an AWS-powered Secret Santa exchange platform designed to make organising gift exchanges simpler, more interactive, and more enjoyable.

Whether you're organising an exchange among friends, classmates, or colleagues, SantaVerse brings the entire experience into one place — from creating an exchange and inviting participants to managing wishlists and revealing Secret Santa assignments.

Built as part of **AWS Winter Hacks**, SantaVerse combines a responsive web interface with a cloud-backed architecture to deliver a complete Secret Santa experience.

---

## ✨ Features

### 🎄 Exchange Management
- Create a Secret Santa exchange with its details and gift budget.
- Generate an exchange code for participants to join.
- Allow participants to join an existing exchange using the invitation code.
- Manage exchange participants through the organiser dashboard.
- Keep exchange-related information organised in one place.

### 👥 Participant Management
- View participants in an exchange.
- Support organiser and participant roles.
- Maintain access controls for exchange-related operations.
- Support exchanges with multiple participants.

### 🎁 Personalised Wishlists

Participants can create and manage wishlists containing:
- Gift ideas and preferences.
- Personal interests.
- Things they would prefer to avoid.

The exchange's organiser-defined gift budget is intended to be displayed as a read-only value on participant wishlists, ensuring everyone follows the same budget.

### 🎅 Secret Santa Draw
- Generate Secret Santa assignments for participants.
- Ensure participants receive unique recipient assignments.
- Keep assignments private before the reveal.
- Prevent participants from accessing other participants' assignments.

### 🎬 Interactive Recipient Reveal

The reveal experience is designed to make discovering your recipient more exciting.

It includes:
- A Santa hat animation.
- A shaking and drawing sequence.
- A folded-paper animation.
- An unfolding reveal.
- The assigned recipient's details.
- Access to the recipient's wishlist.

The reveal experience also accounts for reduced-motion accessibility preferences.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 16 |
| UI Library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Backend Platform | AWS Amplify Gen 3 |
| Database | Amplify-managed PostgreSQL |
| Authentication | AWS-backed authentication |
| Cloud Platform | Amazon Web Services |
| Version Control | Git and GitHub |

---

## ☁️ Architecture

SantaVerse uses a Next.js application integrated with AWS Amplify Gen 3 for its cloud backend.

The application separates the user interface from server-side application logic and backend data operations.

### High-level architecture

```text
             USERS
               |
               v
       Next.js Application
        React + TypeScript
               |
               v
       Server-side Logic
               |
               v
        AWS Amplify Gen 3
          /          \
         v            v
 Authentication    PostgreSQL
                       |
                       v
              Application Data
```

### Database

The PostgreSQL database is structured around the core entities required for a Secret Santa exchange:

- **exchanges** – stores exchange information and configuration.
- **participants** – stores participant and exchange membership information.
- **wishlists** – stores participants' gift preferences and wishlist information.
- **assignments** – stores Secret Santa giver-to-recipient mappings.

Foreign keys, constraints, and Row Level Security policies are used to support data integrity and access control.

### Authentication and Access Control

Authentication and authorisation are important parts of the application.

SantaVerse distinguishes between organisers and participants and applies access restrictions to exchange-related operations.

Recipient assignments are intended to remain private until the exchange is revealed. A participant should only be able to retrieve their own assigned recipient after the reveal has been activated.

---

## 🔄 How SantaVerse Works

1. **Create an Exchange** – An organiser creates a Secret Santa exchange and configures its details, including the gift budget.
2. **Invite Participants** – An exchange code is generated and shared with the intended participants.
3. **Join the Exchange** – Participants use the exchange code to join.
4. **Create Wishlists** – Participants add gift ideas, interests, preferences, and things they would like to avoid.
5. **Manage Participants** – The organiser reviews the exchange participants.
6. **Generate the Draw** – Secret Santa assignments are generated for the participants.
7. **Reveal the Recipient** – Participants discover their assigned recipient through the interactive reveal experience.
8. **Explore the Wishlist** – Participants can view their assigned recipient's wishlist to help choose a suitable gift.

---

## 📁 Project Structure

The project follows the Next.js App Router structure.

```text
SantaVerse/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── create/
│   │   ├── dashboard/
│   │   ├── exchange-settings/
│   │   ├── join/
│   │   ├── login/
│   │   ├── participants/
│   │   ├── reveal/
│   │   ├── signup/
│   │   ├── wishlist/
│   │   ├── globals.css
│   │   └── layout.tsx
│   │
│   └── ...
│
├── .github/
│   └── workflows/
│
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

Access to the configured AWS Amplify backend environment is required for cloud-backed functionality.

### 1. Clone the Repository

```bash
git clone https://github.com/MCodesALot/SantaVerse.git
```

### 2. Navigate to the Project Directory

```bash
cd SantaVerse
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure the Backend

SantaVerse uses AWS Amplify Gen 3.

Configure the required Amplify environment and authentication settings using the project's backend configuration and authorised AWS access.

Cloud-backed features require the appropriate backend environment to be available.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing and Build

The following commands can be used to check the application:

### Run ESLint

```bash
npm run lint
```

### Build the Application

```bash
npm run build
```

The project has successfully passed its lint and production build checks during development.

Core end-to-end lifecycle testing has also covered authentication, exchange creation, joining, wishlist persistence, participant management, draw generation, pre-reveal privacy, and recipient reveal.

---

## ☁️ AWS Deployment

SantaVerse uses AWS Amplify Gen 3 for its cloud backend and deployment workflow.

The project has been configured with Preview and Production environments.

The Preview environment has been deployed using the AWS CLI:

```bash
aws amplifygen3 deploy --app santaverse --env preview --logs --region ap-south-1
```

The deployment process supports the integration of the application with its configured cloud backend.

---

## 🔐 Security and Privacy

SantaVerse is designed with participant privacy and exchange integrity in mind.

Key considerations include:

- Role-based access for organisers and participants.
- Controlled access to exchange information.
- Protection of Secret Santa assignments before the reveal.
- Participant-specific recipient retrieval.
- Database constraints and Row Level Security policies.
- Separation of participant wishlist data and assignment information.

The goal is to preserve the surprise while ensuring participants can access the information they need.

---

## 📌 Project Status

The core SantaVerse application and Secret Santa lifecycle have been implemented.

The updated Preview deployment has undergone end-to-end QA covering the main application workflows.

The following additional scenarios remain subject to final verification:

- Wishlist locking scenarios.
- Restriction of draw regeneration after the reveal.
- Final recipient privacy verification.

These checks are being tracked separately from the successfully verified core lifecycle.

---

## 👩‍💻 Built With

SantaVerse was developed collaboratively by a three-member team as part of **AWS Winter Hacks**.

The project involved frontend development, cloud backend integration, database design, authentication, application workflows, and end-to-end quality assurance.

---

## 🎄 Our Goal

SantaVerse aims to make Secret Santa exchanges easier to organise and more fun to participate in.

From the first invitation to the final reveal, everything is brought together in one place.

**Because the best part of Secret Santa should be the surprise — not the organisation.** 🎅
