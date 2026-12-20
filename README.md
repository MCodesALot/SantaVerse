
# 🎅 SantaVerse
### Secret Santa, minus the chaos.

SantaVerse is an AWS-powered Secret Santa exchange platform designed to make organising gift exchanges simpler, more interactive, and more enjoyable.

Whether you're organising an exchange among friends, classmates, or colleagues, SantaVerse brings the entire experience into one place — from creating an exchange and inviting participants to managing wishlists and revealing Secret Santa assignments.

Built as part of **AWS Winter Hacks**, SantaVerse combines a responsive web interface with a cloud-backed architecture to deliver a complete Secret Santa experience.

## 🌐 Live Demo

**Experience SantaVerse:** [Open SantaVerse](https://preview-udhh--santaverse.amplify.app)

Explore the deployed application and experience the Secret Santa exchange lifecycle, from joining an exchange to discovering your assigned recipient.

---

## ✨ Features

### 🎄 Exchange Management
- Create a Secret Santa exchange with its details and gift budget.
- Generate an exchange code for participants to join.
- Allow participants to join an existing exchange using an invitation code.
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

Each exchange has an organiser-defined gift budget. The intended wishlist experience uses this shared budget rather than asking participants to set separate budget ranges.

### 🎅 Secret Santa Draw
- Generate Secret Santa assignments for participants.
- Ensure participants receive unique recipient assignments.
- Keep assignments private before the reveal.
- Restrict recipient information to the appropriate participant.

### 🎬 Interactive Recipient Reveal

The reveal experience makes discovering your assigned recipient more exciting through an animated sequence.

It includes:
- An animated Santa hat.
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

### High-Level Architecture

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
     Authentication   PostgreSQL
                          |
                          v
                   Application Data
```

### Database Design

The PostgreSQL database is structured around the core entities required for a Secret Santa exchange:

- **exchanges** – Stores exchange information and configuration.
- **participants** – Stores participant and exchange membership information.
- **wishlists** – Stores participants' gift preferences and wishlist information.
- **assignments** – Stores Secret Santa giver-to-recipient mappings.

Foreign keys, database constraints, and Row Level Security policies support data integrity and access control.

### Authentication and Access Control

Authentication and authorisation are important parts of the application.

SantaVerse distinguishes between organisers and participants and applies access restrictions to exchange-related operations.

Recipient assignments are designed to remain private until the exchange is revealed. The recipient retrieval workflow is scoped to the authenticated participant and requires the exchange to have been revealed.

---

## 🔄 How SantaVerse Works

1. **Create an Exchange** – An organiser creates a Secret Santa exchange and configures its details, including the gift budget.
2. **Invite Participants** – An exchange code is generated and shared with the intended participants.
3. **Join the Exchange** – Participants use the exchange code to join.
4. **Create Wishlists** – Participants add gift ideas, interests, preferences, and things they would like to avoid.
5. **Manage Participants** – The organiser reviews the participants in the exchange.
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
│   └── lib/
│       └── server/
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

Configure the required Amplify environment, authentication settings, and AWS access using the project's backend configuration.

Cloud-backed features require the appropriate backend environment to be available.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing and Build

The following commands can be used to check the application.

### Run ESLint

```bash
npm run lint
```

### Build the Application

```bash
npm run build
```

The project has successfully passed its lint and production build checks during development.

Core end-to-end lifecycle testing has covered:

- Authentication and navigation.
- Exchange creation and invitation joining.
- Organiser and participant authorisation.
- Wishlist creation, editing, and persistence.
- Participant management.
- Three-participant draw generation.
- Pre-reveal recipient privacy.
- Secret Santa reveal and recipient assignments.
- Recipient wishlist access.

---

## ☁️ AWS Deployment

SantaVerse uses AWS Amplify Gen 3 for its cloud backend and deployment workflow.

The project has been configured with Preview and Production environments.

The Preview environment has been deployed using the AWS CLI.

### Preview Deployment Command

```bash
aws amplifygen3 deploy --app santaverse --env preview --logs --region ap-south-1
```

The Preview environment provides access to the deployed application and its configured cloud backend.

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

These checks are tracked separately from the successfully verified core lifecycle.

---

## 👩‍💻 Built With

SantaVerse was developed collaboratively by a three-member team as part of **AWS Winter Hacks**.

The project involved:

- Frontend development.
- Cloud backend integration.
- Database design.
- Authentication and authorisation.
- Application workflow implementation.
- End-to-end quality assurance.
- Cloud deployment using AWS Amplify Gen 3.

---

## 🎄 Our Goal

SantaVerse aims to make Secret Santa exchanges easier to organise and more fun to participate in.

From the first invitation to the final reveal, everything is brought together in one place.

**Because the best part of Secret Santa should be the surprise — not the organisation.** 🎅
