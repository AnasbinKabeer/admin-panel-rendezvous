
import Link from "next/link";
import {
    ShieldCheck,
    LockKeyhole,
    Camera,
    Database,
    Users,
    FileText,
    Mail,
    ArrowLeft,
    CalendarDays,
} from "lucide-react";

const sections = [
    {
        id: "introduction",
        title: "1. Introduction",
        icon: ShieldCheck,
        content: (
            <p>
                Welcome to Rendezvous'26. This Privacy Policy explains how
                the Rendezvous mobile application collects, uses, stores,
                and protects information when participants and authorized
                users access our services.
            </p>
        ),
    },
    {
        id: "information",
        title: "2. Information We Collect",
        icon: Database,
        content: (
            <>
                <p>Depending on your use of the application, we may process:</p>
                <ul>
                    <li>
                        <strong>Participant information:</strong> Participant
                        ID, name, registration details, team, and category.
                    </li>
                    <li>
                        <strong>Authentication information:</strong> QR code
                        data and authentication tokens required for login.
                    </li>
                    <li>
                        <strong>Event information:</strong> Participation,
                        competition results, scores, and event-related data.
                    </li>
                    <li>
                        <strong>Technical information:</strong> Basic
                        application and device information required for
                        security, troubleshooting, and reliability.
                    </li>
                </ul>
            </>
        ),
    },
    {
        id: "camera",
        title: "3. Camera Permission and QR Scanning",
        icon: Camera,
        content: (
            <p>
                The application requests camera access to scan participant
                QR codes for authentication. Camera access is used for QR
                code scanning. We do not use the camera to continuously
                record or monitor participants. QR code information is
                processed to identify the corresponding participant and
                authorize access to the application.
            </p>
        ),
    },
    {
        id: "usage",
        title: "4. How We Use Information",
        icon: FileText,
        content: (
            <>
                <p>Information is used to:</p>
                <ul>
                    <li>Authenticate registered participants.</li>
                    <li>Display participant profiles and event information.</li>
                    <li>Provide event schedules and live program updates.</li>
                    <li>Display team scores and competition results.</li>
                    <li>Maintain application security.</li>
                    <li>Troubleshoot issues and improve app performance.</li>
                </ul>
            </>
        ),
    },
    {
        id: "security",
        title: "5. Data Storage and Security",
        icon: LockKeyhole,
        content: (
            <p>
                Information is processed through our application backend
                and stored using systems maintained by the event organizers
                and their service providers. We implement appropriate
                technical and organizational measures to protect information
                against unauthorized access, alteration, disclosure, or
                destruction.
            </p>
        ),
    },
    {
        id: "sharing",
        title: "6. Data Sharing",
        icon: Users,
        content: (
            <p>
                We do not sell participants' personal information.
                Information may be accessed by authorized event organizers
                and relevant technical service providers when necessary
                to operate, maintain, and support the application. We do
                not share personal information with third parties for
                their independent advertising purposes.
            </p>
        ),
    },
    {
        id: "retention",
        title: "7. Data Retention and Deletion",
        icon: Database,
        content: (
            <p>
                Participant information is retained for as long as
                necessary to operate the event, maintain relevant records,
                and fulfill legitimate administrative requirements.
                Participants may contact the organizing committee to
                request access, correction, or deletion of their personal
                information, subject to applicable requirements and
                legitimate record-retention needs.
            </p>
        ),
    },
    {
        id: "children",
        title: "8. Children's Privacy",
        icon: Users,
        content: (
            <p>
                The application is intended for registered event
                participants and authorized users. Where participants
                are children, their information will be handled in
                accordance with applicable privacy requirements and
                appropriate parental or guardian involvement.
            </p>
        ),
    },
    {
        id: "third-party",
        title: "9. Third-Party Services",
        icon: LockKeyhole,
        content: (
            <p>
                The application may rely on third-party infrastructure
                and service providers for hosting, backend operations,
                and application functionality. These providers may
                process information as necessary to deliver their
                services, subject to their applicable privacy and
                security practices.
            </p>
        ),
    },
    {
        id: "changes",
        title: "10. Changes to This Policy",
        icon: FileText,
        content: (
            <p>
                We may update this Privacy Policy when our application,
                services, or privacy practices change. Updated versions
                will be published on this page with a revised effective date.
            </p>
        ),
    },
];

export const metadata = {
    title: "Privacy Policy | Rendezvous'26",
    description:
        "Read the privacy policy for the Rendezvous'26 mobile application.",
    robots: {
        index: true,
        follow: true,
    },
};

export default function PrivacyPolicyPage() {
    return (
        <main className="min-h-screen bg-white text-gray-800">
            {/* Header */}
            <header className="border-b border-gray-100">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
                            <ShieldCheck size={22} />
                        </span>
                        <span className="font-bold text-gray-900">
                            Rendezvous<span className="text-green-600">'26</span>
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Home
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="border-b border-gray-100 bg-gradient-to-b from-green-50 to-white px-5 py-16 sm:py-20">
                <div className="mx-auto max-w-3xl text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                        <ShieldCheck size={30} />
                    </div>

                    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
                        Your Privacy Matters
                    </p>

                    <h1 className="text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
                        Privacy Policy
                    </h1>

                    <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-gray-600">
                        Transparency and trust are important to us.
                        Learn how Rendezvous'26 handles your information
                        and protects your privacy.
                    </p>

                    <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-green-100 bg-white px-4 py-2 text-sm text-gray-500">
                        <CalendarDays size={15} className="text-green-600" />
                        Effective Date: November 18, 2026
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[240px_1fr] lg:gap-16">
                {/* Table of contents */}
                <aside className="h-fit lg:sticky lg:top-8">
                    <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                        On this page
                    </h2>

                    <nav className="flex flex-col gap-1">
                        {sections.map((section) => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                className="rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-green-50 hover:text-green-700"
                            >
                                {section.title}
                            </a>
                        ))}
                        <a
                            href="#contact"
                            className="rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-green-50 hover:text-green-700"
                        >
                            11. Contact Us
                        </a>
                    </nav>
                </aside>

                {/* Policy sections */}
                <div className="max-w-3xl">
                    <div className="mb-10 rounded-2xl border border-green-100 bg-green-50/60 p-5 sm:p-6">
                        <p className="text-sm leading-7 text-gray-700">
                            This policy applies specifically to the
                            Rendezvous mobile application and its associated
                            event services. Please read the following
                            sections to understand our privacy practices.
                        </p>
                    </div>

                    <div className="space-y-10">
                        {sections.map((section) => {
                            const Icon = section.icon;

                            return (
                                <article
                                    key={section.id}
                                    id={section.id}
                                    className="scroll-mt-10"
                                >
                                    <div className="mb-4 flex items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                                            <Icon size={20} />
                                        </span>

                                        <h2 className="text-xl font-bold text-gray-900">
                                            {section.title}
                                        </h2>
                                    </div>

                                    <div className="space-y-3 text-[15px] leading-8 text-gray-600 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:text-green-600 [&_li]:before:content-['•'] [&_ul]:space-y-2 [&_ul]:pl-2">
                                        {section.content}
                                    </div>
                                </article>
                            );
                        })}

                        {/* Contact */}
                        {/* <article id="contact" className="scroll-mt-10">
                            <div className="mb-4 flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
                                    <Mail size={20} />
                                </span>

                                <h2 className="text-xl font-bold text-gray-900">
                                    11. Contact Us
                                </h2>
                            </div>

                            <p className="mb-5 text-[15px] leading-8 text-gray-600">
                                For questions, privacy concerns, or requests
                                concerning your personal information,
                                contact the Rendezvous'26 organizing committee.
                            </p>

                            <div className="rounded-2xl border border-gray-200 p-6">
                                <h3 className="font-bold text-gray-900">
                                    Rendezvous'26 Organizing Committee
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-600">
                                    Jamia Madeenathunnoor
                                    <br />
                                    Email: support@yourdomain.com
                                    <br />
                                    Website: yourdomain.com
                                </p>
                            </div>
                        </article> */}
                    </div>

                    <div className="mt-14 border-t border-gray-100 pt-8 text-center text-sm text-gray-400">
                        © 2026 Rendezvous'26. All rights reserved.
                    </div>
                </div>
            </section>

            {/* Footer */}
            {/* <footer className="border-t border-gray-100 bg-gray-50 px-5 py-8">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-gray-500 sm:flex-row">
                    <p>Rendezvous'26 · Jamia Madeenathunnoor</p>
                    <Link
                        href="/"
                        className="font-medium text-green-700 hover:text-green-800"
                    >
                        Visit Website
                    </Link>
                </div>
            </footer> */}
        </main>
    );
}
