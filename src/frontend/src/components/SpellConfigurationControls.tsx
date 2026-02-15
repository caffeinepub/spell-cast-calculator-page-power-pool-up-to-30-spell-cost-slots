import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetAllCallerConfigs,
  useSaveCallerConfig,
  useDeleteCallerConfig,
} from '../hooks/useQueries';
import type { SpellConfiguration } from '../backend';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Save, Loader2, Trash2, Download, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface SpellConfigurationControlsProps {
  currentPowerPool: string;
  currentSpells: Array<{ name: string; cost: string }>;
  onLoad: (config: SpellConfiguration) => void;
}

export function SpellConfigurationControls({
  currentPowerPool,
  currentSpells,
  onLoad,
}: SpellConfigurationControlsProps) {
  const { identity } = useInternetIdentity();
  const [configName, setConfigName] = useState('');
  const [selectedConfig, setSelectedConfig] = useState<string>('');
  const [showOverwriteDialog, setShowOverwriteDialog] = useState(false);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  const { data: configs, isLoading: configsLoading } =
    useGetAllCallerConfigs();
  const saveConfig = useSaveCallerConfig();
  const deleteConfig = useDeleteCallerConfig();

  const isAuthenticated = !!identity;

  const handleSave = () => {
    if (!isAuthenticated) {
      setShowSignInPrompt(true);
      return;
    }

    if (!configName.trim()) {
      return;
    }

    // Check if config name already exists
    const exists = configs?.some(([name]) => name === configName.trim());
    if (exists) {
      setShowOverwriteDialog(true);
      return;
    }

    performSave();
  };

  const performSave = () => {
    const powerPoolNum = Number(currentPowerPool) || 0;
    const config: SpellConfiguration = {
      powerPool: BigInt(powerPoolNum),
      spellSlots: currentSpells.map((spell) => ({
        name: spell.name,
        cost: spell.cost,
      })),
    };

    saveConfig.mutate(
      { name: configName.trim(), config },
      {
        onSuccess: () => {
          setConfigName('');
          setShowOverwriteDialog(false);
        },
      }
    );
  };

  const handleLoad = () => {
    if (!selectedConfig) return;

    const config = configs?.find(([name]) => name === selectedConfig);
    if (config) {
      onLoad(config[1]);
      setSelectedConfig('');
    }
  };

  const handleDelete = () => {
    if (!selectedConfig) return;

    deleteConfig.mutate(selectedConfig, {
      onSuccess: () => {
        setSelectedConfig('');
      },
    });
  };

  return (
    <div className="bg-card rounded-lg shadow-parchment border border-border p-6 space-y-6">
      <h2 className="text-xl font-heading text-foreground">
        Magic Books
        <span className="text-sm text-muted-foreground ml-2 font-normal">
          (Save & Load Configurations)
        </span>
      </h2>

      {!isAuthenticated && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Sign in to save and load your spell configurations.
          </AlertDescription>
        </Alert>
      )}

      {/* Save Section */}
      <div className="space-y-3">
        <Label htmlFor="config-name" className="text-base font-heading">
          Save Current Configuration
        </Label>
        <div className="flex gap-2">
          <Input
            id="config-name"
            type="text"
            value={configName}
            onChange={(e) => setConfigName(e.target.value)}
            placeholder="MAGIC BOOK 1"
            className="flex-1"
            disabled={!isAuthenticated || saveConfig.isPending}
          />
          <Button
            onClick={handleSave}
            disabled={
              !isAuthenticated || !configName.trim() || saveConfig.isPending
            }
            className="gap-2"
          >
            {saveConfig.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save
              </>
            )}
          </Button>
        </div>
        {saveConfig.isError && (
          <p className="text-sm text-destructive" role="alert">
            Error saving configuration. Please try again.
          </p>
        )}
        {saveConfig.isSuccess && (
          <p className="text-sm text-success" role="status">
            Configuration saved successfully!
          </p>
        )}
      </div>

      {/* Load/Delete Section */}
      {isAuthenticated && (
        <div className="space-y-3">
          <Label htmlFor="config-select" className="text-base font-heading">
            Load Saved Configuration
          </Label>
          {configsLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading configurations...
            </div>
          ) : configs && configs.length > 0 ? (
            <>
              <div className="flex gap-2">
                <Select value={selectedConfig} onValueChange={setSelectedConfig}>
                  <SelectTrigger id="config-select" className="flex-1">
                    <SelectValue placeholder="Select a configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {configs.map(([name]) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleLoad}
                  disabled={!selectedConfig || deleteConfig.isPending}
                  variant="secondary"
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Load
                </Button>
                <Button
                  onClick={handleDelete}
                  disabled={!selectedConfig || deleteConfig.isPending}
                  variant="destructive"
                  className="gap-2"
                >
                  {deleteConfig.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
              {deleteConfig.isError && (
                <p className="text-sm text-destructive" role="alert">
                  Error deleting configuration. Please try again.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No saved configurations yet. Save your first one above!
            </p>
          )}
        </div>
      )}

      {/* Overwrite Confirmation Dialog */}
      <AlertDialog open={showOverwriteDialog} onOpenChange={setShowOverwriteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Overwrite Configuration?</AlertDialogTitle>
            <AlertDialogDescription>
              A configuration named "{configName}" already exists. Do you want to
              overwrite it with the current spell configuration?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={performSave}>
              Overwrite
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Sign In Prompt Dialog */}
      <AlertDialog open={showSignInPrompt} onOpenChange={setShowSignInPrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign In Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to sign in to save spell configurations. Please use the
              "Sign in" button in the header to authenticate.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowSignInPrompt(false)}>
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
