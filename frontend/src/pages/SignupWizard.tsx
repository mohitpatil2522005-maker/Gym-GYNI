import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/layout/AuthLayout";
import { StepIndicator } from "../components/ui/StepIndicator";
import { useAuth } from "../context/AuthContext";
import {
  FITNESS_GOALS,
  ACTIVITY_LEVELS,
  MEDICAL_CONDITIONS,
  type FitnessGoal,
  type MedicalCondition,
  type ActivityLevel,
} from "../types";

const STEP_LABELS = ["Account", "Body", "Goals", "Health"];

/* ── Eye icons for password toggle ── */
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const EyeSlashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9.27-3.11-11-7.5a11.72 11.72 0 013.168-4.477M6.343 6.343A9.97 9.97 0 0112 5c5 0 9.27 3.11 11 7.5a11.72 11.72 0 01-4.168 4.477M6.343 6.343L3 3m3.343 3.343l2.829 2.829m4.243 4.243l2.829 2.829M6.343 6.343l11.314 11.314M14.121 14.121A3 3 0 009.879 9.879" />
  </svg>
);

const TOTAL_STEPS = 4;

export function SignupWizard() {
  const { signup, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  /* Step 1 — Account */
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  /* Step 2 — Body & Activity */
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [weight, setWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | "">("");

  /* Step 3 — Goals */
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | "">("");

  /* Step 4 — Health */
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
      const feet = Number(heightFeet);
      const inches = Number(heightInches);
      const totalInches = feet * 12 + inches;
      const w = parseFloat(weight);

      if (
        !heightFeet ||
        !heightInches ||
        !Number.isFinite(feet) ||
        !Number.isFinite(inches) ||
        inches < 0 ||
        inches > 11 ||
        totalInches < 20 ||
        totalInches > 118
      ) {
        setLocalError("Please enter a valid height (1 ft 8 in–9 ft 10 in).");
        return false;
      }
      if (!weight || isNaN(w) || w < 20 || w > 500) {
        setLocalError("Please enter a valid weight (20–500 kg).");
        return false;
      }
      if (!activityLevel) {
        setLocalError("Please select your activity level.");
        return false;
      }
    }

    if (step === 3) {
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

    if (step === 4) {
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
      setStep((s) => Math.min(s + 1, TOTAL_STEPS));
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
          height: (Number(heightFeet) * 12 + Number(heightInches)) * 2.54,
          weight: parseFloat(weight),
          activityLevel: activityLevel as ActivityLevel,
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
        totalSteps={TOTAL_STEPS}
        labels={STEP_LABELS}
      />

      {displayError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={step === TOTAL_STEPS ? handleSubmit : (e) => e.preventDefault()}>
        {/* ── Step 1: Account ── */}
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
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="input-field pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="input-field pr-10"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Body & Activity ── */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              We use your body measurements and activity level to calculate your
              daily calorie and macro targets using the Mifflin-St Jeor equation.
            </p>
            <div>
              <span className="mb-1.5 block text-sm font-medium">
                Height
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="height-feet" className="mb-1.5 block text-xs font-medium text-ink-muted">
                    Feet
                  </label>
                  <input
                    id="height-feet"
                    type="number"
                    min={1}
                    max={9}
                    step="1"
                    required
                    placeholder="5"
                    className="input-field"
                    value={heightFeet}
                    onChange={(e) => setHeightFeet(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="height-inches" className="mb-1.5 block text-xs font-medium text-ink-muted">
                    Inches
                  </label>
                  <input
                    id="height-inches"
                    type="number"
                    min={0}
                    max={11}
                    step="1"
                    required
                    placeholder="9"
                    className="input-field"
                    value={heightInches}
                    onChange={(e) => setHeightInches(e.target.value)}
                  />
                </div>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                Valid range: 1 ft 8 in–9 ft 10 in.
              </p>
            </div>
            <div>
              <label htmlFor="weight" className="mb-1.5 block text-sm font-medium">
                Weight (kg)
              </label>
              <input
                id="weight"
                type="number"
                min={20}
                max={500}
                step="0.1"
                required
                placeholder="e.g. 70"
                className="input-field"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="activity-level" className="mb-1.5 block text-sm font-medium">
                Activity level
              </label>
              <select
                id="activity-level"
                required
                className="input-field"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
              >
                <option value="">Select activity level</option>
                {ACTIVITY_LEVELS.map((al) => (
                  <option key={al.value} value={al.value}>
                    {al.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* ── Step 3: Goals ── */}
        {step === 3 && (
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

        {/* ── Step 4: Health Conditions ── */}
        {step === 4 && (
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
          {step < TOTAL_STEPS ? (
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
