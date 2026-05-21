import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/layout/AuthLayout";
import { StepIndicator } from "../components/ui/StepIndicator";
import { useAuth } from "../context/AuthContext";
import {
  FITNESS_GOALS,
  MEDICAL_CONDITIONS,
  type FitnessGoal,
  type MedicalCondition,
} from "../types";

const STEP_LABELS = ["Account", "Goals", "Health"];

export function SignupWizard() {
  const { signup, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | "">("");

  const [conditions, setConditions] = useState<MedicalCondition[]>([]);
  const [noConditions, setNoConditions] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const toggleNone = () => {
    setNoConditions((prev) => {
      if (!prev) {
        setConditions([]);
      }
      return !prev;
    });
  };

  const toggleCondition = (condition: MedicalCondition) => {
    setNoConditions(false);
    setConditions((prev) =>
      prev.includes(condition)
        ? prev.filter((c) => c !== condition)
        : [...prev, condition]
    );
  };

  const validateStep = (): boolean => {
    setLocalError(null);

    if (step === 1) {
      if (!name.trim() || !email.trim() || !password) {
        setLocalError("Please fill in all fields.");
        return false;
      }
      if (password.length < 8) {
        setLocalError("Password must be at least 8 characters.");
        return false;
      }
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return false;
      }
    }

    if (step === 2) {
      const ageNum = parseInt(age, 10);
      if (!age || isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
        setLocalError("Please enter a valid age (13–120).");
        return false;
      }
      if (!gender.trim()) {
        setLocalError("Please select or enter your gender.");
        return false;
      }
      if (!fitnessGoal) {
        setLocalError("Please select a fitness goal.");
        return false;
      }
    }

    if (step === 3) {
      if (!noConditions && conditions.length === 0) {
        setLocalError(
          'Please select "None" if no conditions apply, or check all that apply.'
        );
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    clearError();
    if (validateStep()) {
      setStep((s) => Math.min(s + 1, 3));
    }
  };

  const handleBack = () => {
    setLocalError(null);
    clearError();
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);

    if (!validateStep()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        healthProfile: {
          age: parseInt(age, 10),
          gender: gender.trim(),
          fitnessGoals: fitnessGoal as FitnessGoal,
          medicalConditions: conditions,
        },
      });
      navigate("/dashboard");
    } catch {
      // handled in context
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = localError || error;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your profile in a few quick steps"
      footer={
        <p className="text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-ink hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <StepIndicator
        currentStep={step}
        totalSteps={3}
        labels={STEP_LABELS}
      />

      {displayError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={step === 3 ? handleSubmit : (e) => e.preventDefault()}>
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="input-field"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="age" className="mb-1.5 block text-sm font-medium">
                Age
              </label>
              <input
                id="age"
                type="number"
                min={13}
                max={120}
                required
                className="input-field"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="gender" className="mb-1.5 block text-sm font-medium">
                Gender
              </label>
              <select
                id="gender"
                required
                className="input-field"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label htmlFor="fitness-goal" className="mb-1.5 block text-sm font-medium">
                Fitness goal
              </label>
              <select
                id="fitness-goal"
                required
                className="input-field"
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value as FitnessGoal)}
              >
                <option value="">Select a goal</option>
                {FITNESS_GOALS.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="mb-4 text-sm text-ink-muted">
              Select any conditions that apply, or choose None if you have no
              health conditions. This helps personalize food recommendations
              later.
            </p>
            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition hover:bg-surface-muted ${
                  noConditions
                    ? "border-accent bg-surface-muted"
                    : "border-surface-border"
                }`}
              >
                <input
                  type="checkbox"
                  checked={noConditions}
                  onChange={toggleNone}
                  className="h-4 w-4 rounded border-surface-border text-accent focus:ring-accent"
                />
                <span className="text-sm font-medium">None — no conditions apply</span>
              </label>
              {MEDICAL_CONDITIONS.map((condition) => (
                <label
                  key={condition}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition hover:bg-surface-muted ${
                    noConditions ? "opacity-50" : "border-surface-border"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={conditions.includes(condition)}
                    onChange={() => toggleCondition(condition)}
                    disabled={noConditions}
                    className="h-4 w-4 rounded border-surface-border text-accent focus:ring-accent disabled:cursor-not-allowed"
                  />
                  <span className="text-sm">{condition}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="btn-secondary flex-1"
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary flex-1"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1"
            >
              {isSubmitting ? "Creating account..." : "Complete signup"}
            </button>
          )}
        </div>
      </form>
    </AuthLayout>
  );
}
