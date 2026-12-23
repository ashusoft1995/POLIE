# 🚔 Hossana Police Management System

A comprehensive police management system built with Spring Boot and Next.js for Hossana Police Department.

## 🎯 Features

### Citizen Portal
- **Crime Reporting** - Submit detailed crime reports online
- **Traffic Incidents** - Report traffic accidents and violations
- **Missing Person Reports** - File missing person cases
- **Officer Nominations** - Nominate officers for exceptional service

### Detective Module
- **Case Management** - Create and manage investigation cases
- **Evidence Tracking** - Chain of custody management
- **Report Review** - Review and assign incoming reports
- **Investigation Notes** - Document case progress

### HR Module
- **Employee Management** - Register and manage police officers
- **Leave Management** - Submit and approve leave requests
- **Payroll System** - Generate and process payroll

### Traffic Department
- **Traffic Report Management** - Handle traffic incident reports
- **Violation Tracking** - Track traffic violations

## 🏗️ Architecture

### Backend
- **Framework**: Spring Boot 3.3.5
- **Language**: Java 21
- **Database**: PostgreSQL
- **Security**: Spring Security + JWT
- **ORM**: Spring Data JPA/Hibernate

### Frontend
- **Framework**: Next.js 16 and React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shared project components, Radix UI primitives, Lucide icons

See the [current system guide](docs/SYSTEM_GUIDE.md) for verified routes, database tables and creation behavior, API/security flows, hosting configuration, integrations, and feature walkthroughs. Older architecture and deployment guides may describe historical plans.

## 📦 Installation

### Prerequisites
- Java 21
- Node.js 20.9+
- PostgreSQL 14+
- Maven 3.9+

### Backend Setup

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend runs on: `http://localhost:8080`

### Frontend Setup

```bash
cd hcops
npm install
npm run dev
```

Frontend runs on: `http://localhost:3000`

### Database Configuration

Update `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/hossana_police
spring.datasource.username=your_username
spring.datasource.password=your_password
```

## 🔐 Authentication

The backend uses JWT bearer authentication, BCrypt password hashes and role-based authorization. Demo staff accounts are seeded by the backend for development only; the seeder currently resets their known passwords at each startup. Disable or replace it before deploying with real accounts. See the [security section of the system guide](docs/SYSTEM_GUIDE.md#7-authentication-and-security-behavior).

## 📊 Database

The backend connects to PostgreSQL using `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`. Hibernate currently updates entity-backed tables at startup (`ddl-auto=update`); there are no checked-in Flyway/Liquibase migrations. The backend also repairs legacy case and missing-person status constraints on startup. See the [database guide](docs/SYSTEM_GUIDE.md#6-database-and-table-creation) before creating or changing a production schema.

## 🔗 API Endpoints

### Authentication endpoints (public)
```
POST /api/auth/login
POST /api/auth/register
POST /api/auth/register/verify
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

Report submissions and staff APIs require authentication; authorized citizens and staff roles may submit reports. Read/manage routes are protected by role-based rules.

### Protected API groups (JWT required)
```
/api/crime-reports
/api/traffic-reports
/api/missing-persons
/api/nominations
/api/cases
/api/evidence
/api/employees
/api/employee-records
/api/leave-requests
/api/payroll
/api/court-referrals
/api/profile
/api/preferences
```

## 🚀 Deployment

### Backend Deployment
```bash
cd backend
mvn clean package
java -jar target/hossana-police-backend-1.0.0.jar
```

### Frontend Deployment
```bash
cd hcops
npm run build
npm start
```

## 📝 Environment Variables

### Backend (.env)
```
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/hossana_police
SPRING_DATASOURCE_USERNAME=your_username
SPRING_DATASOURCE_PASSWORD=your_local_password
SPRING_PROFILES_ACTIVE=production
JWT_SECRET=use-a-long-random-secret
FRONTEND_URL=http://localhost:3000
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

Use a local-only secret for development. Do not commit real `.env` files.

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Developed for Hossana Police Department

## 📞 Support

For support and queries:
- Email:ashenafiabebe604"gmail.com
- Emergency: 0997255611

---

**Version**: 1.0.0  
**Last Updated**: November 2026
