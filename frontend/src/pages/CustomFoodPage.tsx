import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createManualFood } from "../api/logApi";
import { ApiClientError } from "../api/client";

export function CustomFoodPage({ onCreated }: { onCreated?: () => void }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState<number>(100);
  const [unit, setUnit] = useState("g");
  const [calories, setCalories] = useState<number>(0);
  const [protein, setProtein] = useState<number>(0);
  const [carbs, setCarbs] = useState<number>(0);
  const [fat, setFat] = useState<number>(0);
  const [fiber, setFiber] = useState<number>(0);
  const [sugar, setSugar] = useState<number>(0);

  const [ingredients, setIngredients] = useState<Array<{
    name: string;
    quantity: number;
    unit: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
  }>>([]);
  const [showIngredientForm, setShowIngredientForm] = useState(false);
  const [ingName, setIngName] = useState("");
  const [ingQuantity, setIngQuantity] = useState<number>(100);
  const [ingUnit, setIngUnit] = useState("g");
  const [ingCalories, setIngCalories] = useState<number>(0);
  const [ingProtein, setIngProtein] = useState<number>(0);
  const [ingCarbs, setIngCarbs] = useState<number>(0);
  const [ingFat, setIngFat] = useState<number>(0);
  const [ingFiber, setIngFiber] = useState<number>(0);
  const [ingSugar, setIngSugar] = useState<number>(0);

  const handleAddIngredient = () => {
    if (!ingName) return;
    const newIng = {
      name: ingName,
      quantity: Number(ingQuantity),
      unit: ingUnit,
      calories: Number(ingCalories),
      protein: Number(ingProtein),
      carbs: Number(ingCarbs),
      fat: Number(ingFat),
      fiber: Number(ingFiber) || 0,
      sugar: Number(ingSugar) || 0,
    };
    setIngredients([...ingredients, newIng]);
    
    setCalories(prev => Number(prev) + newIng.calories);
    setProtein(prev => Number(prev) + newIng.protein);
    setCarbs(prev => Number(prev) + newIng.carbs);
    setFat(prev => Number(prev) + newIng.fat);
    setFiber(prev => Number(prev) + newIng.fiber);
    setSugar(prev => Number(prev) + newIng.sugar);
    
    setIngName("");
    setIngQuantity(100);
    setIngUnit("g");
    setIngCalories(0);
    setIngProtein(0);
    setIngCarbs(0);
    setIngFat(0);
    setIngFiber(0);
    setIngSugar(0);
    setShowIngredientForm(false);
  };

  const computeHealthScore = () => {
    let score = 5;
    if (protein > 10) score += 2;
    if (fiber > 5) score += 2;
    if (fat > 20) score -= 2;
    if (sugar > 15) score -= 2;
    return Math.min(10, Math.max(1, score));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const score = computeHealthScore();
      await createManualFood({
        foodName,
        calories: Number(calories),
        protein: Number(protein),
        carbs: Number(carbs),
        fat: Number(fat),
        fiber: Number(fiber) || 0,
        sugar: Number(sugar) || 0,
        quantity: Number(quantity),
        unit,
        healthScore: score,
        ingredients,
      });

      if (onCreated) {
        onCreated();
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save food";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-ink">Add Custom Food</h2>
        <p className="text-sm text-ink-muted mt-1">
          Create a custom ingredient or food item when scanning or search fails.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-input p-6 rounded-3xl shadow-sm border border-surface-border">
        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-ink mb-1">Food Name</label>
            <input
              required
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Homemade Chicken Curry"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Quantity</label>
            <input
              required
              type="number"
              min="0"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Unit</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="g">Grams (g)</option>
              <option value="ml">Milliliters (ml)</option>
              <option value="serving">Serving</option>
              <option value="cup">Cup</option>
              <option value="piece">Piece</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Calories (kcal)</label>
            <input
              required
              type="number"
              min="0"
              step="any"
              value={calories}
              onChange={(e) => setCalories(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Protein (g)</label>
            <input
              required
              type="number"
              min="0"
              step="any"
              value={protein}
              onChange={(e) => setProtein(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Carbs (g)</label>
            <input
              required
              type="number"
              min="0"
              step="any"
              value={carbs}
              onChange={(e) => setCarbs(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Fat (g)</label>
            <input
              required
              type="number"
              min="0"
              step="any"
              value={fat}
              onChange={(e) => setFat(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Fiber (g)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={fiber}
              onChange={(e) => setFiber(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Sugar (g)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={sugar}
              onChange={(e) => setSugar(Number(e.target.value))}
              className="w-full rounded-xl border border-input-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Ingredients Section */}
        <div className="border-t border-surface-border pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-ink">Custom Ingredients (Optional)</h3>
            <button
              type="button"
              onClick={() => setShowIngredientForm(!showIngredientForm)}
              className="text-sm text-primary font-medium hover:text-blue-700"
            >
              + Add Ingredient
            </button>
          </div>

          {ingredients.length > 0 && (
            <ul className="space-y-3 mb-4">
              {ingredients.map((ing, idx) => (
                <li key={idx} className="flex justify-between items-center bg-surface p-3 rounded-xl border border-surface-border text-sm">
                  <div>
                    <span className="font-medium text-ink">{ing.name}</span>
                    <span className="text-ink-muted ml-2">({ing.quantity}{ing.unit})</span>
                  </div>
                  <div className="text-ink-muted">
                    {ing.calories}kcal • {ing.protein}g P • {ing.carbs}g C • {ing.fat}g F
                  </div>
                </li>
              ))}
            </ul>
          )}

          {showIngredientForm && (
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-4">
              <h4 className="text-sm font-semibold text-blue-900">New Ingredient Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-blue-900 mb-1">Name</label>
                  <input
                    type="text"
                    value={ingName}
                    onChange={(e) => setIngName(e.target.value)}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                    placeholder="e.g. Olive Oil"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Quantity</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingQuantity}
                    onChange={(e) => setIngQuantity(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Unit</label>
                  <select
                    value={ingUnit}
                    onChange={(e) => setIngUnit(e.target.value)}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  >
                    <option value="g">Grams (g)</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="serving">Serving</option>
                    <option value="cup">Cup</option>
                    <option value="piece">Piece</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Calories</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingCalories}
                    onChange={(e) => setIngCalories(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Protein (g)</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingProtein}
                    onChange={(e) => setIngProtein(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Carbs (g)</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingCarbs}
                    onChange={(e) => setIngCarbs(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Fat (g)</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingFat}
                    onChange={(e) => setIngFat(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Fiber (g)</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingFiber}
                    onChange={(e) => setIngFiber(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-900 mb-1">Sugar (g)</label>
                  <input
                    type="number" min="0" step="any"
                    value={ingSugar}
                    onChange={(e) => setIngSugar(Number(e.target.value))}
                    className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-input"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
                >
                  Save Ingredient
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl border border-input-border text-sm text-ink hover:bg-surface-muted"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Food"}
          </button>
        </div>
      </form>
    </div>
  );
}
