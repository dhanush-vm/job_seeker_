import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui";
import { ArrowRight, Layout, History, Rocket } from "lucide-react";

function App() {
    const apps = [
        {
            title: "Legacy App",
            description: "The original vanilla JS implementation of the Job Tracker.",
            icon: <History className="h-8 w-8 text-muted-foreground" />,
            url: "http://localhost:5001",
            tag: "Vanilla JS"
        },
        {
            title: "Job Tracker V1",
            description: "First iteration using React and Vite with basic tracking features.",
            icon: <Layout className="h-8 w-8 text-primary" />,
            url: "http://localhost:5002",
            tag: "React + Vite"
        },
        {
            title: "Job Tracker V2",
            description: "The latest premium version with detailed analytics and RBAC.",
            icon: <Rocket className="h-8 w-8 text-blue-600" />,
            url: "http://localhost:5003",
            tag: "Premium"
        }
    ];

    return (
        <div className="min-h-screen bg-background font-sans antialiased">
            {/* Header */}
            <header className="border-b bg-card">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
                            K
                        </div>
                        <span className="font-serif text-xl font-bold">KodNest Portal</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        Unified Workspace
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-12">
                <div className="mb-12 text-center">
                    <h1 className="mb-4 font-serif text-4xl font-bold tracking-tight lg:text-5xl">
                        Select Your Application
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        Access all your job tracking tools from a single secure entry point.
                        Choose the version you need to work with.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {apps.map((app) => (
                        <a
                            key={app.title}
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block transition-all hover:scale-[1.02]"
                        >
                            <Card className="h-full border-2 border-transparent transition-colors hover:border-primary/20 hover:bg-muted/50">
                                <CardHeader>
                                    <div className="mb-4 flex items-center justify-between">
                                        <div className="rounded-full bg-muted p-3 group-hover:bg-background">
                                            {app.icon}
                                        </div>
                                        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                            {app.tag}
                                        </span>
                                    </div>
                                    <CardTitle className="font-serif text-2xl">{app.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="mb-6 text-base">
                                        {app.description}
                                    </CardDescription>
                                    <div className="flex items-center text-sm font-medium text-primary group-hover:underline">
                                        Launch Application <ArrowRight className="ml-2 h-4 w-4" />
                                    </div>
                                </CardContent>
                            </Card>
                        </a>
                    ))}
                </div>
            </main>

            {/* Footer */}
            <footer className="mt-auto border-t py-8 text-center text-sm text-muted-foreground">
                <p>&copy; 2026 KodNest. All rights reserved.</p>
            </footer>
        </div>
    )
}

export default App
