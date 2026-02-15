import { useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { parseNonNegativeNumber } from '../utils/numberParsing';
import { AuthControls } from '../components/AuthControls';
import { SpellConfigurationControls } from '../components/SpellConfigurationControls';
import type { SpellConfiguration } from '../backend';

interface SpellSlot {
  id: number;
  name: string;
  cost: string;
}

export function SpellCalculatorPage() {
  const [powerPool, setPowerPool] = useState<string>('100');
  const [spells, setSpells] = useState<SpellSlot[]>(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      name: '',
      cost: '',
    }))
  );

  const handlePowerPoolChange = (value: string) => {
    setPowerPool(value);
  };

  const handleSpellNameChange = (id: number, name: string) => {
    setSpells((prev) =>
      prev.map((spell) => (spell.id === id ? { ...spell, name } : spell))
    );
  };

  const handleSpellCostChange = (id: number, cost: string) => {
    setSpells((prev) =>
      prev.map((spell) => (spell.id === id ? { ...spell, cost } : spell))
    );
  };

  const handleClearAll = () => {
    setPowerPool('');
    setSpells(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        name: '',
        cost: '',
      }))
    );
  };

  const handleLoadConfiguration = (config: SpellConfiguration) => {
    setPowerPool(config.powerPool.toString());
    setSpells(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        name: config.spellSlots[i]?.name || '',
        cost: config.spellSlots[i]?.cost || '',
      }))
    );
  };

  const calculateMaxCasts = (cost: string): string => {
    const poolValue = parseNonNegativeNumber(powerPool);
    const costValue = parseNonNegativeNumber(cost);

    if (poolValue === null || costValue === null) {
      return '—';
    }

    if (costValue === 0) {
      return '—';
    }

    return Math.floor(poolValue / costValue).toString();
  };

  const isValidNumber = (value: string): boolean => {
    if (value === '') return true;
    const num = parseNonNegativeNumber(value);
    return num !== null;
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-accent" />
              <h1 className="text-3xl font-heading text-foreground">
                Spell Casting Calculator
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleClearAll}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors"
                aria-label="Clear all spells and reset power pool"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
              <AuthControls />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Power Pool Section */}
          <div className="bg-card rounded-lg shadow-parchment border border-border p-6">
            <label htmlFor="power-pool" className="block mb-2">
              <span className="text-lg font-heading text-foreground">
                Power Pool
              </span>
              <span className="text-sm text-muted-foreground ml-2">
                (Total available power)
              </span>
            </label>
            <input
              id="power-pool"
              type="text"
              inputMode="numeric"
              value={powerPool}
              onChange={(e) => handlePowerPoolChange(e.target.value)}
              className={`w-full max-w-xs px-4 py-3 rounded-md border bg-input text-foreground text-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring ${
                !isValidNumber(powerPool)
                  ? 'border-destructive focus:ring-destructive'
                  : 'border-border'
              }`}
              placeholder="Enter power pool"
              aria-invalid={!isValidNumber(powerPool)}
              aria-describedby={
                !isValidNumber(powerPool) ? 'power-pool-error' : undefined
              }
            />
            {!isValidNumber(powerPool) && (
              <p
                id="power-pool-error"
                className="mt-2 text-sm text-destructive"
                role="alert"
              >
                Please enter a valid non-negative number
              </p>
            )}
          </div>

          {/* Save/Load Configuration Section */}
          <SpellConfigurationControls
            currentPowerPool={powerPool}
            currentSpells={spells}
            onLoad={handleLoadConfiguration}
          />

          {/* Spells Grid */}
          <div className="bg-card rounded-lg shadow-parchment border border-border p-6">
            <h2 className="text-xl font-heading text-foreground mb-4">
              Spell List
              <span className="text-sm text-muted-foreground ml-2 font-normal">
                (Up to 30 spells)
              </span>
            </h2>

            {/* Header Row */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 mb-3 pb-2 border-b border-border">
              <div className="col-span-1 text-sm font-semibold text-muted-foreground">
                #
              </div>
              <div className="col-span-5 text-sm font-semibold text-muted-foreground">
                Spell Name
              </div>
              <div className="col-span-3 text-sm font-semibold text-muted-foreground">
                Cost
              </div>
              <div className="col-span-3 text-sm font-semibold text-muted-foreground">
                Max Casts
              </div>
            </div>

            {/* Spell Rows */}
            <div className="space-y-3">
              {spells.map((spell, index) => {
                const maxCasts = calculateMaxCasts(spell.cost);
                const isCostValid = isValidNumber(spell.cost);

                return (
                  <div
                    key={spell.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 p-3 md:p-0 rounded-md md:rounded-none bg-secondary/30 md:bg-transparent border md:border-0 border-border"
                  >
                    {/* Number */}
                    <div className="hidden md:flex md:col-span-1 items-center">
                      <span className="text-sm text-muted-foreground font-medium">
                        {index + 1}
                      </span>
                    </div>

                    {/* Mobile Number */}
                    <div className="md:hidden text-xs text-muted-foreground font-semibold mb-1">
                      Spell #{index + 1}
                    </div>

                    {/* Spell Name */}
                    <div className="md:col-span-5">
                      <label
                        htmlFor={`spell-name-${spell.id}`}
                        className="md:hidden text-xs text-muted-foreground mb-1 block"
                      >
                        Name
                      </label>
                      <input
                        id={`spell-name-${spell.id}`}
                        type="text"
                        value={spell.name}
                        onChange={(e) =>
                          handleSpellNameChange(spell.id, e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-sm border border-border bg-input text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                        placeholder="Spell name"
                        aria-label={`Spell ${index + 1} name`}
                      />
                    </div>

                    {/* Cost */}
                    <div className="md:col-span-3">
                      <label
                        htmlFor={`spell-cost-${spell.id}`}
                        className="md:hidden text-xs text-muted-foreground mb-1 block"
                      >
                        Cost
                      </label>
                      <input
                        id={`spell-cost-${spell.id}`}
                        type="text"
                        inputMode="numeric"
                        value={spell.cost}
                        onChange={(e) =>
                          handleSpellCostChange(spell.id, e.target.value)
                        }
                        className={`w-full px-3 py-2 rounded-sm border bg-input text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring text-sm ${
                          !isCostValid
                            ? 'border-destructive focus:ring-destructive'
                            : 'border-border'
                        }`}
                        placeholder="Cost"
                        aria-label={`Spell ${index + 1} cost`}
                        aria-invalid={!isCostValid}
                      />
                      {!isCostValid && (
                        <p className="mt-1 text-xs text-destructive" role="alert">
                          Invalid
                        </p>
                      )}
                    </div>

                    {/* Max Casts */}
                    <div className="md:col-span-3">
                      <label
                        className="md:hidden text-xs text-muted-foreground mb-1 block"
                      >
                        Max Casts
                      </label>
                      <div className="flex items-center h-[42px] px-3 py-2 rounded-sm bg-muted/50 border border-border">
                        <span
                          className={`text-sm font-semibold ${
                            maxCasts === '—'
                              ? 'text-muted-foreground'
                              : 'text-accent'
                          }`}
                          aria-label={`Maximum casts for spell ${index + 1}: ${maxCasts}`}
                        >
                          {maxCasts}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Built with love using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined'
                  ? window.location.hostname
                  : 'spell-calculator'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
