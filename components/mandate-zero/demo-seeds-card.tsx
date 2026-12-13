"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DEFAULT_SEED } from "./data";
import type { AppLanguage } from "./i18n";
import type { DemoSeed } from "./types";

function SeedGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="6.5" rx="5.5" ry="2.5" />
      <path d="M6.5 6.5v5.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V6.5" />
      <path d="M6.5 12v5.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V12" />
    </svg>
  );
}

function CollapseGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 9l5 5 5-5" />
      <path d="M5 18h14" />
    </svg>
  );
}

interface DemoSeedsCardProps {
  language: AppLanguage;
  seedInput: string;
  onSeedInputChange: (value: string) => void;
  onStartRunWithSeed: (seedValue: string) => void;
  onClearLocalData: () => void;
  newSeedName: string;
  onNewSeedNameChange: (value: string) => void;
  newSeedValue: string;
  onNewSeedValueChange: (value: string) => void;
  onAddCustomSeed: () => void;
  seedMessage: string | null;
  allSeeds: DemoSeed[];
  onRemoveCustomSeed: (seedId: string) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function DemoSeedsCard({
  language,
  seedInput,
  onSeedInputChange,
  onStartRunWithSeed,
  onClearLocalData,
  newSeedName,
  onNewSeedNameChange,
  newSeedValue,
  onNewSeedValueChange,
  onAddCustomSeed,
  seedMessage,
  allSeeds,
  onRemoveCustomSeed,
  collapsed,
  onToggleCollapsed,
}: DemoSeedsCardProps) {
  const isBg = language === "bg";
  const toggleLabel = collapsed
    ? isBg
      ? "Razgurni demo siydovete"
      : "Expand demo seeds"
    : isBg
      ? "Svii demo siydovete"
      : "Collapse demo seeds";

  if (collapsed) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center p-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full"
            aria-label={toggleLabel}
            onClick={onToggleCollapsed}
            data-testid="demo-seeds-toggle"
          >
            <SeedGlyph className="h-5 w-5" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{isBg ? "Demo siydove" : "Demo Seeds"}</CardTitle>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0 rounded-full"
            aria-label={toggleLabel}
            onClick={onToggleCollapsed}
            data-testid="demo-seeds-toggle"
          >
            <CollapseGlyph className="h-4 w-4" />
          </Button>
        </div>
        <CardDescription className="hidden sm:block">
          {isBg
            ? "Gotovi scenarii za deterministichni demonstracii."
            : "Scenario presets for deterministic demos."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <details className="group rounded-lg border p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {isBg ? "Biblioteka sus siydove" : "Seed Library"}
              </p>
              <p className="text-xs text-muted-foreground">
                {allSeeds.length} {isBg ? "scenariya" : "scenarios"}
              </p>
            </div>
            <span className="text-xs text-muted-foreground group-open:hidden">
              {isBg ? "Razgurni" : "Expand"}
            </span>
            <span className="hidden text-xs text-muted-foreground group-open:inline">
              {isBg ? "Svii" : "Collapse"}
            </span>
          </summary>

          <div className="mt-4 space-y-4">
            <div className="grid gap-2 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <Label htmlFor="seed-input">{isBg ? "Tekusht siyd" : "Current Seed"}</Label>
                <Input
                  id="seed-input"
                  value={seedInput}
                  onChange={(event) => onSeedInputChange(event.target.value)}
                  placeholder={DEFAULT_SEED}
                />
              </div>
              <Button onClick={() => onStartRunWithSeed(seedInput)} variant="outline">
                {isBg ? "Restart" : "Restart"}
              </Button>
            </div>

            <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto] md:items-end">
              <div>
                <Label htmlFor="new-seed-name">{isBg ? "Ime na siyd" : "Seed Name"}</Label>
                <Input
                  id="new-seed-name"
                  value={newSeedName}
                  onChange={(event) => onNewSeedNameChange(event.target.value)}
                  placeholder={isBg ? "Demo: pazarna panika" : "Investor Panic Demo"}
                />
              </div>
              <div>
                <Label htmlFor="new-seed-value">{isBg ? "Stoynost na siyd" : "Seed Value"}</Label>
                <Input
                  id="new-seed-value"
                  value={newSeedValue}
                  onChange={(event) => onNewSeedValueChange(event.target.value)}
                  placeholder={seedInput}
                />
              </div>
              <Button onClick={onAddCustomSeed}>{isBg ? "Dobavi" : "Add"}</Button>
            </div>

            <div className="flex items-center justify-between gap-2">
              {seedMessage ? <p className="text-xs text-muted-foreground">{seedMessage}</p> : <span />}
              <Button onClick={onClearLocalData} variant="destructive" size="sm">
                {isBg ? "Izchisti lokalnite danni" : "Clear Local Data"}
              </Button>
            </div>

            <div className="space-y-2">
              {allSeeds.map((seed) => (
                <div
                  key={seed.id}
                  className="flex items-center justify-between gap-2 rounded-md border p-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{seed.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{seed.value}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onStartRunWithSeed(seed.value)}
                    >
                      {isBg ? "Zaredi" : "Load"}
                    </Button>
                    {seed.custom ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => onRemoveCustomSeed(seed.id)}
                      >
                        {isBg ? "Premahni" : "Remove"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}