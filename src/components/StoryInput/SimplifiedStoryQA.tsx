import React, { useState } from 'react';
import { useStory } from '../../context/StoryContext';
import { StoryArchetype, FactTier } from '../../types';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Zap,
  Shuffle,
  BookOpen,
  Compass,
  Sliders,
  Flame,
  ShieldAlert,
  HelpCircle,
  Film,
  Smile,
  Search,
  Laugh,
  Layers,
  Feather,
  Cpu,
  Ghost,
  Heart,
  Palette,
  CheckCircle2,
  Wand2,
} from 'lucide-react';

interface SimplifiedStoryQAProps {
  onSwitchToAdvanced: () => void;
  onGenerateBlueprint: () => void;
  isProcessing: boolean;
}

export const SimplifiedStoryQA: React.FC<SimplifiedStoryQAProps> = ({
  onSwitchToAdvanced,
  onGenerateBlueprint,
  isProcessing,
}) => {
  const {
    storyInputState,
    setStoryInputState,
    selectedArchetype,
    setSelectedArchetype,
  } = useStory();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isAiSuggesting, setIsAiSuggesting] = useState<string | null>(null);

  // Helper to safely update a field in storyInputState as a canonical USER_FACT
  const handleUpdateField = (fieldName: string, value: string) => {
    setStoryInputState(prev => ({
      ...prev,
      [fieldName]: {
        value,
        tier: value.trim() ? ('USER_FACT' as FactTier) : ('UNSPECIFIED' as FactTier),
        isSkipped: false,
      },
    }));
  };

  // Helper to get raw string value of a field
  const getFieldValue = (fieldName: string): string => {
    const field = (storyInputState as any)[fieldName];
    return field?.value || '';
  };

  // Archetype definitions for Step 1
  const archetypes: {
    id: StoryArchetype;
    name: string;
    description: string;
    icon: any;
    accent: string;
    tag: string;
  }[] = [
    {
      id: 'satire',
      name: 'Satire & Comedy',
      description: 'Absurd systems, bureaucratic mutiny, and razor-sharp social wit.',
      icon: Smile,
      accent: 'amber',
      tag: 'Irony & Absurdity',
    },
    {
      id: 'illustrated_novel',
      name: 'Illustrated Novel',
      description: 'Lush literary prose paired with atmospheric, painterly full-page plates.',
      icon: BookOpen,
      accent: 'indigo',
      tag: 'Prose & Visuals',
    },
    {
      id: 'mystery',
      name: 'Mystery & Detective',
      description: 'Enigmas, suspects, red herrings, and logical deductions under pressure.',
      icon: Search,
      accent: 'emerald',
      tag: 'Clues & Whodunit',
    },
    {
      id: 'comic',
      name: 'Comic Book',
      description: 'Dynamic 4-to-6 panel action layouts, punchy speech, and visual humor.',
      icon: Zap,
      accent: 'rose',
      tag: 'Panels & Action',
    },
    {
      id: 'graphic_novel',
      name: 'Graphic Novel',
      description: 'Cinematic sequential pacing, deep subtext, and graphic storytelling.',
      icon: Layers,
      accent: 'purple',
      tag: 'Sequential Art',
    },
    {
      id: 'sci_fi',
      name: 'Science Fiction',
      description: 'Futuristic speculation, cosmic wonder, artificial intelligence, and existential stakes.',
      icon: Cpu,
      accent: 'cyan',
      tag: 'Worldbuilding & Tech',
    },
    {
      id: 'fantasy',
      name: 'Epic Fantasy',
      description: 'Mythic lore, intricate magic systems, ancient destinies, and grand quests.',
      icon: Compass,
      accent: 'violet',
      tag: 'Magic & Lore',
    },
    {
      id: 'thriller',
      name: 'Suspense & Thriller',
      description: 'A ticking clock, psychological tension, relentless escalation, and high peril.',
      icon: Flame,
      accent: 'orange',
      tag: 'Ticking Clock',
    },
    {
      id: 'writing_manual',
      name: 'Craft Writing Manual',
      description: 'Pedagogical craft breakdowns, structured author labs, and exercise prompts.',
      icon: Feather,
      accent: 'teal',
      tag: 'Masterclass Guide',
    },
    {
      id: 'romance',
      name: 'Romance & Drama',
      description: 'Emotional vulnerability, deep relationship arcs, and heartfelt conflict.',
      icon: Heart,
      accent: 'pink',
      tag: 'Emotion & Bonds',
    },
    {
      id: 'horror',
      name: 'Horror & Supernatural',
      description: 'Eerie dread, creeping psychological tension, and uncanny confrontations.',
      icon: Ghost,
      accent: 'stone',
      tag: 'Dread & Mystery',
    },
  ];

  // AI Field Suggestion caller
  const handleAiSuggest = async (fieldName: string, fieldLabel: string) => {
    setIsAiSuggesting(fieldName);
    try {
      const res = await fetch('/api/gemini/story-input/suggest-field', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formData: storyInputState,
          archetype: selectedArchetype,
          fieldName,
          fieldLabel,
        }),
      });

      if (!res.ok) throw new Error('Suggestion failed');
      const data = await res.json();
      if (data.suggestion) {
        handleUpdateField(fieldName, data.suggestion);
      }
    } catch (err: any) {
      console.warn('AI suggestion error:', err);
    } finally {
      setIsAiSuggesting(null);
    }
  };

  // Surprise Me caller for Step 2
  const handleSurpriseMe = async () => {
    setIsAiSuggesting('surprise');
    try {
      const res = await fetch('/api/gemini/story-input/surprise-me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archetype: selectedArchetype }),
      });
      if (!res.ok) throw new Error('Surprise Me failed');
      const fullForm = await res.json();
      setStoryInputState(fullForm);
    } catch (err: any) {
      console.warn('Surprise Me error:', err);
    } finally {
      setIsAiSuggesting(null);
    }
  };

  // Preset Idea Sparks per Archetype
  const getPremiseSparks = (archetype: StoryArchetype) => {
    switch (archetype) {
      case 'satire':
        return [
          'An actuary discovers Mondays are an administrative fraud and starts an underground chronological revolt.',
          'An AI customer support bot achieves sentience and files a formal HR complaint against humanity.',
          'A junior diplomat at an intergalactic summit accidentally declares war while trying to order coffee.',
        ];
      case 'mystery':
        return [
          'A locked-room theft occurs on a luxury sleeper train traveling through an isolated blizzard.',
          'A retired puzzle-maker receives a series of antique clocks that count down to unsolved cold cases.',
          'An art conservator uncovers a coded message hidden under the varnish of a priceless Renaissance portrait.',
        ];
      case 'sci_fi':
        return [
          'A deep-space salvage crew boards an ancient derelict vessel that appears larger on the inside than the outside.',
          'A planetary weather engineer discovers that the atmosphere is responding to human thought.',
          'In a city where sleep is privatized, a freelance dream-courier accepts a forbidden memory contraband.',
        ];
      case 'comic':
      case 'graphic_novel':
        return [
          'A superhero whose only power is inconvenient probability manipulation tries to stop a bank robbery.',
          'A neon-drenched cyberpunk courier must protect a biological AI through the subterranean rain-soaked city.',
          'Two rival culinary wizards enter a secret underground tournament where every dish has magical consequences.',
        ];
      case 'writing_manual':
        return [
          'A masterclass on building inexorable narrative tension through subtext and structural ticking clocks.',
          'The architecture of comic dialogue: rhythm, visual beats, and character subtext in sequential art.',
          'Crafting unputdownable mystery plots: the mathematics of clue matrices and narrative misdirection.',
        ];
      default:
        return [
          'A reluctant protagonist uncovers a hidden conspiracy that turns their quiet world upside down.',
          'An unlikely alliance forms between two rivals to stop a catastrophic disaster before midnight.',
          'A forgotten artifact resurfaces, demanding a choice between personal safety and the greater good.',
        ];
    }
  };

  const steps = [
    { num: 1, title: 'Format & Genre', subtitle: 'Choose your story canvas' },
    { num: 2, title: 'The Core Spark', subtitle: 'What is this story about?' },
    { num: 3, title: 'The Protagonist', subtitle: 'Who leads the journey?' },
    { num: 4, title: 'Conflict & Stakes', subtitle: 'What stands in their way?' },
    { num: 5, title: 'Tone & Style', subtitle: 'Visual mood and resolution' },
    { num: 6, title: 'Specialized Spark', subtitle: 'Genre-tailored narrative hook' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-[11px] uppercase tracking-wider border border-indigo-100 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-indigo-600" />
              Simplified Story Builder
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Step {currentStep} of {steps.length}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {steps[currentStep - 1].title}
          </h2>
          <p className="text-xs text-slate-500">
            {steps[currentStep - 1].subtitle} — Answer simply, or let AI assist. Every answer becomes a permanent, locked narrative fact.
          </p>
        </div>

        {/* Switch to Advanced Deep-Edit Mode Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchToAdvanced}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 flex items-center gap-2 transition"
            title="Switch to full 50-field granular editor, power tools, and deep architecture"
          >
            <Sliders className="w-3.5 h-3.5 text-slate-600" />
            <span>Switch to Advanced Studio</span>
          </button>
        </div>
      </div>

      {/* Step Stepper Progress Bar */}
      <div className="grid grid-cols-6 gap-2 bg-slate-200/60 p-1.5 rounded-xl">
        {steps.map(s => {
          const isDone = s.num < currentStep;
          const isCurrent = s.num === currentStep;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setCurrentStep(s.num)}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition text-center truncate ${
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDone
                  ? 'bg-white text-indigo-700 border border-indigo-100'
                  : 'text-slate-500 hover:bg-white/50'
              }`}
            >
              {isDone ? (
                <Check className="w-3 h-3 shrink-0 text-emerald-600" />
              ) : (
                <span className="w-4 h-4 rounded-full bg-black/10 text-[10px] flex items-center justify-center shrink-0">
                  {s.num}
                </span>
              )}
              <span className="hidden sm:inline truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 min-h-[380px] flex flex-col justify-between">
        {/* STEP 1: FORMAT & GENRE */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                What kind of story do you want to create?
              </h3>
              <p className="text-xs text-slate-500">
                Select your primary storytelling medium. This configures the layout engine, memory rules, and tone.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
              {archetypes.map(arch => {
                const Icon = arch.icon;
                const isSelected = selectedArchetype === arch.id;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => {
                      setSelectedArchetype(arch.id);
                    }}
                    className={`p-4 rounded-xl border text-left transition relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">{arch.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {arch.description}
                      </p>
                    </div>
                    <span className="mt-3 inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold w-fit">
                      {arch.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: THE CORE SPARK & PREMISE */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  What is your story about?
                </h3>
                <p className="text-xs text-slate-500">
                  Describe the spark in a sentence or two. Don&apos;t worry about polish—we will refine the architecture together.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={isAiSuggesting === 'surprise'}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-600" />
                <span>{isAiSuggesting === 'surprise' ? 'Generating...' : 'Surprise Me'}</span>
              </button>
            </div>

            {/* Core Idea Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Core Idea / Premise
              </label>
              <textarea
                rows={3}
                value={getFieldValue('coreIdea')}
                onChange={e => handleUpdateField('coreIdea', e.target.value)}
                placeholder="e.g. Arthur Pendleton discovers Mondays are a statistical fraud and launches a revolt..."
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 leading-relaxed"
              />
            </div>

            {/* Quick Spark Ideas */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Or click an idea spark to start:
              </span>
              <div className="space-y-1.5">
                {getPremiseSparks(selectedArchetype).map((spark, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleUpdateField('coreIdea', spark)}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-xs text-slate-700 transition flex items-start gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{spark}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: THE PROTAGONIST */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Who is at the heart of this journey?
              </h3>
              <p className="text-xs text-slate-500">
                Define the protagonist, what they are striving for, and their internal vulnerability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Protagonist Name & Role */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Protagonist Name & Role
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiSuggest('protagonistName', 'Protagonist Name and Role')}
                    disabled={isAiSuggesting === 'protagonistName'}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Suggest</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={getFieldValue('protagonistName')}
                  onChange={e => handleUpdateField('protagonistName', e.target.value)}
                  placeholder="e.g. Arthur Vance, Senior Actuary"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* What they want most (External Goal) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    External Goal (What they want)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiSuggest('protagonistWant', 'Protagonist Want')}
                    disabled={isAiSuggesting === 'protagonistWant'}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Suggest</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={getFieldValue('protagonistWant')}
                  onChange={e => handleUpdateField('protagonistWant', e.target.value)}
                  placeholder="e.g. Abolish Mondays and reclaim 52 free days a year"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Internal Need / Fatal Flaw */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Internal Need / Fatal Flaw (What holds them back)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiSuggest('protagonistNeed', 'Protagonist Need / Flaw')}
                    disabled={isAiSuggesting === 'protagonistNeed'}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Suggest</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={getFieldValue('protagonistNeed')}
                  onChange={e => handleUpdateField('protagonistNeed', e.target.value)}
                  placeholder="e.g. He must learn that true rebellion requires trusting others, not just neat spreadsheet math"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CONFLICT & STAKES */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                What stands in their way, and what happens if they fail?
              </h3>
              <p className="text-xs text-slate-500">
                A story lives and dies by the friction between the protagonist and their opposition.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Primary Obstacle / Antagonist */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Primary Obstacle / Antagonist
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiSuggest('primaryObstacle', 'Primary Obstacle and Opponent')}
                    disabled={isAiSuggesting === 'primaryObstacle'}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Suggest</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={getFieldValue('primaryObstacle')}
                  onChange={e => handleUpdateField('primaryObstacle', e.target.value)}
                  placeholder="e.g. The Municipal Ledger Guild and their rigid calendar auditors"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* The Stakes */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    The Stakes (If they fail...)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiSuggest('stakes', 'Dramatic Stakes')}
                    disabled={isAiSuggesting === 'stakes'}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Suggest</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={getFieldValue('stakes')}
                  onChange={e => handleUpdateField('stakes', e.target.value)}
                  placeholder="e.g. Sentenced to eternal overtime in the Sub-Basement Archive"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Quick Stakes Chips */}
              <div className="md:col-span-2 space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quick Stakes Ideas:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Irreversible loss of personal freedom',
                    'Total exposure of a career-ending secret',
                    'Destruction of the city infrastructure',
                    'Condemned to endless bureaucratic exile',
                    'Loss of the one person they were trying to protect',
                  ].map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleUpdateField('stakes', s)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 transition"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: TONE & STYLE */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                What is the emotional tone and how should it resolve?
              </h3>
              <p className="text-xs text-slate-500">
                Establish the prose style, emotional atmosphere, and the kind of ending the reader will experience.
              </p>
            </div>

            <div className="space-y-4">
              {/* Tone Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Narrative Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    'Witty, Dry & Satirical',
                    'Dark, Gritty & Atmospheric',
                    'Whimsical & Playful',
                    'Epic, Mythic & Grand',
                    'Suspenseful & Taut',
                    'Melancholic & Reflective',
                    'Fast-Paced & Kinetic',
                    'Intellectual & Analytical',
                  ].map((tone, idx) => {
                    const isSelected = getFieldValue('tone') === tone;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleUpdateField('tone', tone)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {tone}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ending Preference */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Ending Resolution
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      label: 'Triumphant Victory',
                      desc: 'The protagonist achieves their goal and overcomes the system.',
                    },
                    {
                      label: 'Bittersweet Transformation',
                      desc: 'A heavy price is paid, but essential internal growth is won.',
                    },
                    {
                      label: 'Ironic Comedic Twist',
                      desc: 'The solution creates a brand-new, hilarious dilemma.',
                    },
                  ].map((ending, idx) => {
                    const isSelected = getFieldValue('endingPreference') === ending.label;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleUpdateField('endingPreference', ending.label)}
                        className={`p-3 rounded-xl border text-left transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <h5 className="text-xs font-bold text-slate-900">{ending.label}</h5>
                        <p className="text-[11px] text-slate-500 mt-0.5">{ending.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: SPECIALIZED GENRE SPARK */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Specialized {(selectedArchetype || 'genre').replace(/_/g, ' ')} Focus
              </h3>
              <p className="text-xs text-slate-500">
                A tailored question specifically designed to sharpen your {(selectedArchetype || 'genre').replace(/_/g, ' ')} narrative.
              </p>
            </div>

            {/* Custom tailored input based on archetype */}
            <div className="space-y-4">
              {selectedArchetype === 'satire' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    What absurd institution, corporate habit, or cultural rule is being satirized?
                  </label>
                  <textarea
                    rows={3}
                    value={getFieldValue('targetOfMockery')}
                    onChange={e => handleUpdateField('targetOfMockery', e.target.value)}
                    placeholder="e.g. Unending corporate meetings that could have been emails, and mandatory fun days..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              {selectedArchetype === 'mystery' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    What is the central crime or enigma, and what is the crucial red herring?
                  </label>
                  <textarea
                    rows={3}
                    value={getFieldValue('centralPuzzle')}
                    onChange={e => handleUpdateField('centralPuzzle', e.target.value)}
                    placeholder="e.g. The stolen ledger was found in the vault, but the timestamps were doctored..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              {selectedArchetype === 'comic' || selectedArchetype === 'graphic_novel' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    What is the signature visual hook, running gag, or action motif?
                  </label>
                  <textarea
                    rows={3}
                    value={getFieldValue('visualStyleMotif')}
                    onChange={e => handleUpdateField('visualStyleMotif', e.target.value)}
                    placeholder="e.g. Dramatic four-panel split screens with comedic deadpan reactions..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              ) : null}

              {selectedArchetype === 'writing_manual' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    What core craft discipline or workshop methodology is taught?
                  </label>
                  <textarea
                    rows={3}
                    value={getFieldValue('pedagogicalFocus')}
                    onChange={e => handleUpdateField('pedagogicalFocus', e.target.value)}
                    placeholder="e.g. The 7-step scene anatomy, micro-tension, and dialogue subtext drills..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              {/* General Hook for other archetypes */}
              {!['satire', 'mystery', 'comic', 'graphic_novel', 'writing_manual'].includes(
                selectedArchetype
              ) && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    What unique world rule, secret technology, or magical constraint governs the story?
                  </label>
                  <textarea
                    rows={3}
                    value={getFieldValue('uniqueHook')}
                    onChange={e => handleUpdateField('uniqueHook', e.target.value)}
                    placeholder="e.g. Every lie told causes a tangible physical ripple in the surrounding weather..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              {/* Summary of what will happen next */}
              <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs text-indigo-950">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Ready to Synthesize Master Blueprint</span>
                </div>
                <p className="text-[11px] text-indigo-900 leading-relaxed">
                  Clicking below will construct your <strong>11-Point Master Narrative Blueprint</strong>, locking all your facts, architecting scenes, and unlocking the full deep-editing studio!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-3 mt-4">
          <div>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSwitchToAdvanced}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium underline"
              >
                Skip Q&A to Full Studio
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStep < steps.length ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onGenerateBlueprint}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>{isProcessing ? 'Synthesizing...' : 'GENERATE MASTER BLUEPRINT'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
