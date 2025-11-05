import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Github, Copy, Check } from "lucide-react";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error, refetch } = trpc.pet.generate.useQuery(
    { owner, repo },
    { enabled: submitted && owner.length > 0 && repo.length > 0 }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (owner && repo) {
      setSubmitted(true);
      refetch();
    }
  };

  const handleCopyEmbed = () => {
    const embedUrl = `${window.location.origin}/api/pet/${owner}/${repo}.svg`;
    const markdown = `![Repo Pet](${embedUrl})`;
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast.success("Embed code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExampleClick = (exampleOwner: string, exampleRepo: string) => {
    setOwner(exampleOwner);
    setRepo(exampleRepo);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Github className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent">
            Visualize Your Repository's Health
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Generate a unique procedural pet that represents your GitHub repository's activity, 
            health, and community engagement. Perfect for your README!
          </p>
        </div>

        {/* Generator Form */}
        <Card className="max-w-2xl mx-auto mb-8 shadow-lg">
          <CardHeader>
            <CardTitle>Generate Your Repo Pet</CardTitle>
            <CardDescription>
              Enter a GitHub repository owner and name to create your pet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="owner">Repository Owner</Label>
                  <Input
                    id="owner"
                    placeholder="e.g., facebook"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="repo">Repository Name</Label>
                  <Input
                    id="repo"
                    placeholder="e.g., react"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Pet...
                  </>
                ) : (
                  <>
                    <Github className="mr-2 h-4 w-4" />
                    Generate Pet
                  </>
                )}
              </Button>
            </form>

            {/* Example Repos */}
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-600 mb-3">Try these examples:</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExampleClick("facebook", "react")}
                >
                  facebook/react
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExampleClick("microsoft", "vscode")}
                >
                  microsoft/vscode
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExampleClick("vercel", "next.js")}
                >
                  vercel/next.js
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="max-w-2xl mx-auto mb-8">
            <AlertDescription>
              Error: {error.message}. Please check the repository name and try again.
            </AlertDescription>
          </Alert>
        )}

        {/* Results */}
        {data && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Pet Display */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Your Repo Pet</CardTitle>
                <CardDescription>
                  {owner}/{repo}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-lg p-4 flex justify-center">
                  <div dangerouslySetInnerHTML={{ __html: data.svg }} />
                </div>
                <div className="mt-4">
                  <Button onClick={handleCopyEmbed} className="w-full" variant="outline">
                    {copied ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Embed Code
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Metrics Display */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Repository Metrics</CardTitle>
                <CardDescription>
                  Data used to generate your pet
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <MetricItem label="Health Score" value={data.metrics.healthScore} max={100} />
                  <MetricItem label="Happiness Score" value={data.metrics.happinessScore} max={100} />
                  <MetricItem label="Stars" value={data.metrics.stars.toLocaleString()} />
                  <MetricItem label="Forks" value={data.metrics.forks.toLocaleString()} />
                  <MetricItem label="Contributors" value={data.metrics.contributorCount} />
                  <MetricItem label="Commits (30d)" value={data.metrics.commitCount30d} />
                  <MetricItem label="Issue Close Rate" value={`${data.metrics.issueCloseRate}%`} />
                  <MetricItem label="PR Merge Rate" value={`${data.metrics.prMergeRate}%`} />
                  <MetricItem label="Last Commit" value={`${data.metrics.lastCommitDays}d ago`} />
                </div>
                {data.metrics.primaryLanguage && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600">
                      Primary Language: <span className="font-semibold">{data.metrics.primaryLanguage}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Embed Instructions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>How to Use</CardTitle>
                <CardDescription>
                  Add your pet to your GitHub README
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Markdown</Label>
                  <code className="block mt-2 p-3 bg-gray-100 rounded text-sm overflow-x-auto">
                    ![Repo Pet]({window.location.origin}/api/pet/{owner}/{repo}.svg)
                  </code>
                </div>
                <div>
                  <Label className="text-sm font-medium">HTML</Label>
                  <code className="block mt-2 p-3 bg-gray-100 rounded text-sm overflow-x-auto">
                    &lt;img src="{window.location.origin}/api/pet/{owner}/{repo}.svg" alt="Repo Pet" /&gt;
                  </code>
                </div>
                <p className="text-sm text-gray-600">
                  The pet updates automatically based on your repository's latest metrics (cached for 1 hour).
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>Built with ❤️ for the GitHub community</p>
        </div>
      </footer>
    </div>
  );
}

function MetricItem({ label, value, max }: { label: string; value: string | number; max?: number }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xl font-semibold">
        {value}
        {max && <span className="text-sm text-gray-500">/{max}</span>}
      </p>
    </div>
  );
}
