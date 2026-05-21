import { FoodScanner } from "../components/scanner/FoodScanner";
import { useAuth } from "../context/AuthContext";

export function DashboardPage() {
  const { user } = useAuth();
  const profile = user?.healthProfile;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hello, {user?.name?.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Scan food to get personalized nutrition guidance for your goals.
        </p>
      </section>

      <section className="card">
        <h2 className="mb-4 text-lg font-medium">AI Food Scanner</h2>
        <FoodScanner />
      </section>

      {profile && (
        <section className="card">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
            Your profile
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-muted">Fitness goal</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {profile.fitnessGoals || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Age</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {profile.age ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Gender</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {profile.gender || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Health conditions</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {profile.medicalConditions?.length
                  ? profile.medicalConditions.join(", ")
                  : "None"}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
