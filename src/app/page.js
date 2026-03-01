"use client";

import React, { useState, useRef, useEffect } from 'react';

// Optimized Health Blueprint Intake Form
// With conditional logic and streamlined questions

export default function HealthBlueprintChat() {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [conversationFlow, setConversationFlow] = useState([]);
  const messagesEndRef = useRef(null);

  // Build conversation flow based on answers (conditional logic)
  const buildConversationFlow = (currentAnswers) => {
    const isMale = currentAnswers.gender === 'Male';
    const isFemale = currentAnswers.gender === 'Female';
    const useMetric = currentAnswers.units === 'Metric (kg, cm)';
    const takingMeds = currentAnswers.medications === 'Yes';
    const usedDrugs = currentAnswers.drugs === 'Yes';

    const flow = [
      // WELCOME
      {
        id: 'welcome',
        type: 'intro',
        messages: [
          "Welcome to the Awake Strong Health Blueprint Assessment.",
          "This comprehensive intake will help me understand your health in detail. Please answer honestly - all information is confidential.",
          "If you don't understand a term, feel free to Google it or skip. The more thoroughly you complete this, the better I can understand your inner and outer environment and overall health picture.",
          "Ready to begin?"
        ],
        showStart: true
      },

      // BASIC INFO
      { id: 'name', key: 'name', type: 'text', messages: ["What is your full name?"] },
      { id: 'email', key: 'email', type: 'text', messages: ["What is your email address?"] },
      { id: 'age', key: 'age', type: 'text', messages: ["What is your age?"] },
      {
        id: 'gender', key: 'gender', type: 'select',
        messages: ["What is your biological sex?"],
        options: ['Male', 'Female', 'Prefer not to say']
      },
      { id: 'phone', key: 'phone', type: 'text', messages: ["Contact number?"] },
      { id: 'location', key: 'location', type: 'text', messages: ["Where are you located? (City, Country)"] },

      // UNITS
      {
        id: 'units', key: 'units', type: 'select',
        messages: ["Which measurement system do you prefer?"],
        options: ['Metric (kg, cm)', 'Imperial (lbs, inches)']
      },

      // PHYSICAL (conditional based on units)
      {
        id: 'current_weight', key: 'current_weight', type: 'text',
        messages: [useMetric ? "Current weight in kg?" : "Current weight in lbs?"]
      },
      {
        id: 'target_weight', key: 'target_weight', type: 'text',
        messages: [useMetric ? "Target weight in kg? (or 'N/A')" : "Target weight in lbs? (or 'N/A')"]
      },
      {
        id: 'height', key: 'height', type: 'text',
        messages: [useMetric ? "Height in cm?" : "Height in feet and inches? (e.g., 5'10\")"]
      },

      // GOALS
      { id: 'reason', key: 'reason', type: 'textarea', messages: ["What is your main reason for seeking health coaching?"] },
      { id: 'goal', key: 'goal', type: 'textarea', messages: ["What is your primary health goal?"] },

      // LIFESTYLE
      { id: 'career', key: 'career', type: 'text', messages: ["What is your occupation?"] },
      {
        id: 'activity_level', key: 'activity_level', type: 'select',
        messages: ["How would you describe your physical activity level?"],
        options: ['Sedentary (desk job, minimal movement)', 'Lightly active (some walking)', 'Moderately active (exercise 2-3x/week)', 'Very active (exercise 4-5x/week)', 'Extremely active (daily intense exercise)']
      },
      { id: 'sleep_hours', key: 'sleep_hours', type: 'select', messages: ["Average hours of sleep per night?"], options: ['Less than 5', '5-6', '6-7', '7-8', '8-9', 'More than 9'] },

      // ENERGY & CONSTITUTION
      {
        id: 'constitution', key: 'constitution', type: 'multiselect',
        messages: ["Which of these describe your current state? (Select all that apply)"],
        options: [
          'I feel tired/exhausted and want more energy',
          'I feel an excess of energy or fullness',
          'I experience stagnation or blockage sensations',
          'I easily become upset or nervous under stress',
          'Symptoms improve with rest',
          'Symptoms improve with movement',
          'Symptoms worsen with stress',
          'Symptoms worsen after eating'
        ],
        allowSkip: true
      },

      // TEMPERATURE
      {
        id: 'temperature', key: 'temperature', type: 'multiselect',
        messages: ["Temperature preferences and sensations:"],
        options: [
          'Often feel cold',
          'Often feel hot',
          'Cold hands/feet',
          'Prefer warm environments',
          'Prefer cool environments',
          'Night sweats',
          'Hot flashes'
        ],
        allowSkip: true
      },

      // DIET & DIGESTION (Combined)
      {
        id: 'diet_allergens', key: 'diet_allergens', type: 'multiselect',
        messages: ["Which foods do you regularly consume?"],
        options: [
          'Wheat/Gluten (bread, pasta, cereals)',
          'Dairy (milk, cheese, yogurt)',
          'Eggs',
          'Nightshades (tomatoes, peppers, potatoes, eggplant)',
          'Legumes (beans, lentils, peanuts)',
          'High-oxalate foods (spinach, nuts, chocolate)',
          'Sulfur-rich foods (onions, garlic, cruciferous veg)',
          'High-FODMAP foods'
        ],
        allowSkip: true
      },

      {
        id: 'digestion', key: 'digestion', type: 'multiselect',
        messages: ["Digestive symptoms - select all that apply:"],
        options: [
          'Bloating after eating',
          'Gas/flatulence',
          'Acid reflux/heartburn',
          'Burping/belching',
          'Nausea',
          'Difficulty digesting fats',
          'Difficulty digesting meat',
          'Constipation',
          'Diarrhea/loose stools',
          'Alternating constipation and diarrhea',
          'Undigested food in stool',
          'Foul-smelling stool',
          'Floating stools',
          'Blood in stool',
          'Mucus in stool',
          'Feeling of incomplete emptying'
        ],
        allowSkip: true
      },

      {
        id: 'stool', key: 'stool', type: 'select',
        messages: ["Typical stool consistency:"],
        options: [
          '1-2: Hard lumps, constipated',
          '3-4: Smooth, well-formed (ideal)',
          '5-6: Soft, loose, mushy',
          '7: Liquid/diarrhea',
          'Variable/changes frequently'
        ]
      },

      // PHYSICAL SIGNS (Combined - eyes, nails, skin, hair, tongue)
      {
        id: 'physical_signs', key: 'physical_signs', type: 'multiselect',
        messages: ["Physical signs - select all that apply:"],
        options: [
          'Dark circles under eyes',
          'Puffy/swollen eyes',
          'Red/bloodshot eyes',
          'Dry eyes',
          'Vertical ridges on nails',
          'Brittle/splitting nails',
          'White spots on nails',
          'Dry skin',
          'Oily skin',
          'Acne',
          'Eczema/psoriasis/dermatitis',
          'Easy bruising',
          'Slow wound healing',
          'Hair loss/thinning',
          'Premature greying',
          'Dandruff',
          'Coated tongue',
          'Geographic tongue (patchy)',
          'Cracked/fissured tongue',
          'Swollen tongue',
          'Bleeding gums',
          'Cracked heels'
        ],
        allowSkip: true
      },

      // ORAL HEALTH
      {
        id: 'oral_health', key: 'oral_health', type: 'multiselect',
        messages: ["Dental/oral health:"],
        options: [
          'Mercury/amalgam fillings',
          'Root canals',
          'Cavities',
          'Gum disease/gingivitis',
          'Receding gums',
          'Bad breath',
          'TMJ issues/jaw pain',
          'Teeth grinding'
        ],
        allowSkip: true
      },

      // ENERGY & STRESS PATTERNS
      {
        id: 'energy_patterns', key: 'energy_patterns', type: 'multiselect',
        messages: ["Energy and stress patterns:"],
        options: [
          'Need coffee to function in morning',
          'Afternoon energy crash',
          'Second wind of energy at night',
          'Wake up tired despite sleeping enough',
          'Fatigue after eating',
          'Shaky/irritable if meal is missed',
          'Crave sugar/carbs',
          'Crave salt',
          'Easily angered/short-fused',
          'Anxious/nervous',
          'Low mood/depression',
          'Brain fog/poor concentration',
          'Poor short-term memory',
          'Racing thoughts',
          'Difficulty making decisions'
        ],
        allowSkip: true
      },

      // SLEEP
      {
        id: 'sleep_issues', key: 'sleep_issues', type: 'multiselect',
        messages: ["Sleep issues:"],
        options: [
          'Difficulty falling asleep',
          'Wake during the night',
          'Difficulty getting back to sleep',
          'Wake too early',
          'Nightmares',
          'Sleep apnea/snoring',
          'Use screens within 1hr of bed',
          'Eat within 2hrs of bed',
          'Consume caffeine after 3pm'
        ],
        allowSkip: true
      },

      // PAIN & INFLAMMATION
      {
        id: 'pain', key: 'pain', type: 'multiselect',
        messages: ["Pain and inflammation:"],
        options: [
          'Headaches/migraines',
          'Joint pain',
          'Muscle pain/aches',
          'Back pain',
          'Neck/shoulder tension',
          'Stiffness in morning',
          'Swelling/water retention',
          'Numbness/tingling'
        ],
        allowSkip: true
      },

      // INFECTIONS & PATHOGENS
      {
        id: 'infections', key: 'infections', type: 'multiselect',
        messages: ["Current or past infections/conditions:"],
        options: [
          'Candida/yeast infections',
          'Oral thrush',
          'Jock itch',
          'Athletes foot/toenail fungus',
          'UTIs (recurrent)',
          'Sinus infections (chronic)',
          'Cold sores/herpes',
          'H. Pylori (current or past)',
          'Parasites (confirmed or suspected)',
          'Mold exposure',
          'Food poisoning history',
          'Epstein-Barr virus',
          'Lyme disease'
        ],
        allowSkip: true
      },

      // MOLD EXPOSURE
      {
        id: 'mold', key: 'mold', type: 'multiselect',
        messages: ["Mold-related - select if applicable:"],
        options: [
          'Live/work in humid climate',
          'Water-damaged building exposure',
          'Visible mold in home/work',
          'Symptoms worse after coffee',
          'Light sensitivity',
          'Static shocks frequently',
          'Metallic taste',
          'Poor concentration in certain buildings'
        ],
        allowSkip: true
      },

      // THYROID (Combined)
      {
        id: 'thyroid', key: 'thyroid', type: 'multiselect',
        messages: ["Thyroid-related symptoms:"],
        options: [
          'Difficulty losing weight',
          'Difficulty gaining weight',
          'Cold intolerance',
          'Heat intolerance',
          'Losing outer third of eyebrow',
          'Dry skin and hair',
          'Constipation',
          'Fast heart rate/palpitations',
          'Trembling hands',
          'Nervousness/anxiety',
          'Fatigue despite rest',
          'Morning body temp below 36.5°C/97.7°F'
        ],
        allowSkip: true
      },

      // BLOOD SUGAR
      {
        id: 'blood_sugar', key: 'blood_sugar', type: 'multiselect',
        messages: ["Blood sugar symptoms:"],
        options: [
          'Tired after eating',
          'Shaky between meals',
          'Irritable when hungry',
          'Constant thirst',
          'Frequent urination',
          'Family history of diabetes',
          'Crave sweets after meals',
          'Energy crashes'
        ],
        allowSkip: true
      },

      // LIVER & DETOX
      {
        id: 'liver_detox', key: 'liver_detox', type: 'multiselect',
        messages: ["Liver and detoxification:"],
        options: [
          'Chemical sensitivity',
          'Strong body odor',
          'Alcohol intolerance',
          'Caffeine sensitivity',
          'Yellowish eyes or skin',
          'Pain under right rib cage',
          'Skin issues (acne, rashes)',
          'Hormone imbalances',
          'Headaches isolated above eyes'
        ],
        allowSkip: true
      },

      // EMF & ENVIRONMENT
      {
        id: 'environment', key: 'environment', type: 'multiselect',
        messages: ["Environmental factors:"],
        options: [
          'Phone in bedroom while sleeping',
          'Heavy screen time (8+ hrs/day)',
          'Rarely go outside/nature',
          'Live in urban area',
          'Work in office with electronics',
          'Use Bluetooth headphones regularly',
          'Rarely ground/walk barefoot on earth',
          'Poor air quality (pollution/indoor)'
        ],
        allowSkip: true
      },

      // TRAUMA HISTORY
      {
        id: 'trauma', key: 'trauma', type: 'multiselect',
        messages: ["Significant life events (past or present):"],
        options: [
          'Major stress/pressure (work, academic, family)',
          'Relationship difficulties/breakups',
          'Heartbreak or painful romantic experiences',
          'Loss of loved one',
          'Financial stress',
          'Physical injury/accident',
          'Surgery',
          'Emotional/physical abuse',
          'Major life transitions',
          'Chronic illness diagnosis',
          'Betrayal/trust issues'
        ],
        allowSkip: true
      },

      // MEDICATIONS
      {
        id: 'medications', key: 'medications', type: 'select',
        messages: ["Are you currently taking any medications?"],
        options: ['Yes', 'No']
      },
    ];

    // Conditional: Medication list (only if taking meds)
    if (takingMeds) {
      flow.push({
        id: 'medications_list', key: 'medications_list', type: 'textarea',
        messages: ["Please list all medications:"]
      });
    }

    // DRUGS
    flow.push({
      id: 'drugs', key: 'drugs', type: 'select',
      messages: ["Have you used recreational drugs (past or present)?"],
      options: ['Yes', 'No', 'Prefer not to say']
    });

    // Conditional: Drug details (only if used)
    if (usedDrugs) {
      flow.push({
        id: 'drugs_detail', key: 'drugs_detail', type: 'textarea',
        messages: ["What kind and for how long?"]
      });
    }

    // ALCOHOL
    flow.push({
      id: 'alcohol', key: 'alcohol', type: 'select',
      messages: ["Alcohol consumption:"],
      options: ['Never', 'Rarely (few times/year)', 'Monthly', 'Weekly', 'Daily']
    });

    // SUPPLEMENTS
    flow.push({
      id: 'supplements', key: 'supplements', type: 'textarea',
      messages: ["Current supplements? (or 'None')"]
    });

    // FEMALE-SPECIFIC (only if female)
    if (isFemale) {
      flow.push({
        id: 'female_hormones', key: 'female_hormones', type: 'multiselect',
        messages: ["Female hormone symptoms:"],
        options: [
          'Heavy periods',
          'Painful periods',
          'Irregular cycles',
          'PMS symptoms',
          'Breast tenderness',
          'Mood swings with cycle',
          'Bloating with cycle',
          'Hot flashes',
          'Night sweats',
          'Vaginal dryness',
          'Low libido',
          'Fertility challenges',
          'PCOS diagnosed',
          'Endometriosis diagnosed',
          'Fibroids/cysts'
        ],
        allowSkip: true
      });

      flow.push({
        id: 'cycle', key: 'cycle', type: 'textarea',
        messages: ["Describe your menstrual cycle (length, regularity, any issues):"]
      });

      flow.push({
        id: 'birth_control', key: 'birth_control', type: 'textarea',
        messages: ["Birth control? If yes, which type and any side effects? (or 'None')"]
      });
    }

    // MALE-SPECIFIC (only if male)
    if (isMale) {
      flow.push({
        id: 'male_hormones', key: 'male_hormones', type: 'multiselect',
        messages: ["Male hormone symptoms:"],
        options: [
          'Low libido',
          'Erectile difficulties',
          'Decreased morning erections',
          'Fatigue/low energy',
          'Loss of muscle mass',
          'Increased body fat (chest, hips)',
          'Mood changes/irritability',
          'Poor concentration',
          'Low motivation',
          'Decreased confidence',
          'Previous steroid use'
        ],
        allowSkip: true
      });
    }

    // ADDITIONAL INFO
    flow.push({
      id: 'additional_info', key: 'additional_info', type: 'textarea',
      messages: ["Anything else important about your health history, current situation, or questions?"]
    });

    // COMPLETE
    flow.push({
      id: 'complete', type: 'complete',
      messages: [
        "Thank you for completing this assessment, {name}!",
        "Your Health Blueprint will be sent to Cezary for review.",
        "You can also download a copy for your records.",
        "Click Submit to finish."
      ]
    });

    return flow;
  };

  // Initialize with basic flow
  useEffect(() => {
    const initialFlow = buildConversationFlow({});
    setConversationFlow(initialFlow);
    if (messages.length === 0 && initialFlow.length > 0) {
      addAIMessages(initialFlow[0].messages, initialFlow[0].showStart);
    }
  }, []);

  // Rebuild flow when key answers change
  useEffect(() => {
    if (answers.gender || answers.units || answers.medications || answers.drugs) {
      const newFlow = buildConversationFlow(answers);
      setConversationFlow(newFlow);
    }
  }, [answers.gender, answers.units, answers.medications, answers.drugs]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addAIMessages = async (msgs, showStart = false, delay = 400) => {
    setIsTyping(true);

    for (let i = 0; i < msgs.length; i++) {
      await new Promise(resolve => setTimeout(resolve, delay));
      let processedMsg = msgs[i]
        .replace('{name}', answers.name || 'friend')
        .replace('{email}', answers.email || 'your email');
      setMessages(prev => [...prev, { type: 'ai', text: processedMsg }]);
    }

    setIsTyping(false);
    if (showStart) {
      setMessages(prev => [...prev, { type: 'action', action: 'start' }]);
    }
  };

  const handleStart = () => {
    setMessages(prev => prev.filter(m => m.action !== 'start'));
    setMessages(prev => [...prev, { type: 'user', text: "Let's begin!" }]);
    setCurrentStep(1);
    setTimeout(() => {
      if (conversationFlow[1]) {
        addAIMessages(conversationFlow[1].messages);
      }
    }, 300);
  };

  const handleTextSubmit = (e) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const step = conversationFlow[currentStep];
    setMessages(prev => [...prev, { type: 'user', text: inputValue }]);
    setAnswers(prev => ({ ...prev, [step.key]: inputValue }));
    setInputValue('');

    proceedToNextStep({ ...answers, [step.key]: inputValue });
  };

  const handleSelectOption = (option) => {
    const step = conversationFlow[currentStep];
    setMessages(prev => [...prev, { type: 'user', text: option }]);
    const newAnswers = { ...answers, [step.key]: option };
    setAnswers(newAnswers);

    proceedToNextStep(newAnswers);
  };

  const handleMultiSelect = (selectedOptions) => {
    const step = conversationFlow[currentStep];
    const text = selectedOptions.length > 0 ? selectedOptions.join(', ') : 'None selected';
    setMessages(prev => [...prev, { type: 'user', text }]);
    setAnswers(prev => ({ ...prev, [step.key]: selectedOptions }));

    proceedToNextStep({ ...answers, [step.key]: selectedOptions });
  };

  const proceedToNextStep = (currentAnswers) => {
    // Rebuild flow with current answers for conditional logic
    const updatedFlow = buildConversationFlow(currentAnswers);
    setConversationFlow(updatedFlow);

    const nextStep = currentStep + 1;
    if (nextStep < updatedFlow.length) {
      setCurrentStep(nextStep);
      setTimeout(() => {
        const nextStepData = updatedFlow[nextStep];
        if (nextStepData) {
          // Update messages with current answer context
          const processedMessages = nextStepData.messages.map(msg => {
            if (msg.includes('kg') || msg.includes('cm') || msg.includes('lbs')) {
              const useMetric = currentAnswers.units === 'Metric (kg, cm)';
              if (nextStepData.id === 'current_weight') {
                return useMetric ? "Current weight in kg?" : "Current weight in lbs?";
              }
              if (nextStepData.id === 'target_weight') {
                return useMetric ? "Target weight in kg? (or 'N/A')" : "Target weight in lbs? (or 'N/A')";
              }
              if (nextStepData.id === 'height') {
                return useMetric ? "Height in cm?" : "Height in feet and inches? (e.g., 5'10\")";
              }
            }
            return msg;
          });
          addAIMessages(processedMessages);
        }
      }, 400);
    }
  };

  const formatAnswersAsMarkdown = () => {
    const date = new Date().toISOString().split('T')[0];
    const clientName = answers.name || 'Unknown';

    let md = `# Health Blueprint Intake Form\n\n`;
    md += `**Client:** ${clientName}\n`;
    md += `**Date:** ${date}\n`;
    md += `**Email:** ${answers.email || 'Not provided'}\n\n`;
    md += `---\n\n`;

    // Basic Information
    md += `## Basic Information\n\n`;
    md += `| Field | Value |\n|-------|-------|\n`;
    md += `| Name | ${answers.name || 'N/A'} |\n`;
    md += `| Email | ${answers.email || 'N/A'} |\n`;
    md += `| Age | ${answers.age || 'N/A'} |\n`;
    md += `| Gender | ${answers.gender || 'N/A'} |\n`;
    md += `| Phone | ${answers.phone || 'N/A'} |\n`;
    md += `| Location | ${answers.location || 'N/A'} |\n\n`;

    // Physical Stats
    const isMetric = answers.units === 'Metric (kg, cm)';
    md += `## Physical Stats\n\n`;
    md += `| Field | Value |\n|-------|-------|\n`;
    md += `| Units | ${answers.units || 'N/A'} |\n`;
    md += `| Current Weight | ${answers.current_weight || 'N/A'} |\n`;
    md += `| Target Weight | ${answers.target_weight || 'N/A'} |\n`;
    md += `| Height | ${answers.height || 'N/A'} |\n\n`;

    // Goals & Lifestyle
    md += `## Goals & Lifestyle\n\n`;
    md += `**Reason for Contact:**\n${answers.reason || 'N/A'}\n\n`;
    md += `**Health Goal:**\n${answers.goal || 'N/A'}\n\n`;
    md += `**Occupation:** ${answers.career || 'N/A'}\n\n`;
    md += `**Activity Level:** ${answers.activity_level || 'N/A'}\n\n`;
    md += `**Sleep Hours:** ${answers.sleep_hours || 'N/A'}\n\n`;

    // All symptom categories
    const symptomCategories = [
      { key: 'constitution', title: 'Constitution & Energy State' },
      { key: 'temperature', title: 'Temperature' },
      { key: 'diet_allergens', title: 'Diet/Foods Consumed' },
      { key: 'digestion', title: 'Digestive Symptoms' },
      { key: 'stool', title: 'Stool Quality' },
      { key: 'physical_signs', title: 'Physical Signs' },
      { key: 'oral_health', title: 'Oral Health' },
      { key: 'energy_patterns', title: 'Energy & Stress Patterns' },
      { key: 'sleep_issues', title: 'Sleep Issues' },
      { key: 'pain', title: 'Pain & Inflammation' },
      { key: 'infections', title: 'Infections & Pathogens' },
      { key: 'mold', title: 'Mold Exposure' },
      { key: 'thyroid', title: 'Thyroid Symptoms' },
      { key: 'blood_sugar', title: 'Blood Sugar' },
      { key: 'liver_detox', title: 'Liver & Detox' },
      { key: 'environment', title: 'Environmental Factors' },
      { key: 'trauma', title: 'Life Events & Trauma' },
      { key: 'female_hormones', title: 'Female Hormones' },
      { key: 'male_hormones', title: 'Male Hormones' }
    ];

    md += `## Symptom Assessment\n\n`;

    for (const cat of symptomCategories) {
      const value = answers[cat.key];
      if (value && (Array.isArray(value) ? value.length > 0 : value)) {
        md += `### ${cat.title}\n`;
        if (Array.isArray(value)) {
          value.forEach(item => {
            md += `- ${item}\n`;
          });
        } else {
          md += `${value}\n`;
        }
        md += `\n`;
      }
    }

    // Medical History
    md += `## Medical History\n\n`;
    md += `**Taking Medication:** ${answers.medications || 'N/A'}\n\n`;
    if (answers.medications === 'Yes') {
      md += `**Medications List:**\n${answers.medications_list || 'N/A'}\n\n`;
    }
    md += `**Recreational Drug Use:** ${answers.drugs || 'N/A'}\n\n`;
    if (answers.drugs === 'Yes') {
      md += `**Drug Details:**\n${answers.drugs_detail || 'N/A'}\n\n`;
    }
    md += `**Alcohol:** ${answers.alcohol || 'N/A'}\n\n`;
    md += `**Supplements:**\n${answers.supplements || 'None'}\n\n`;

    // Gender-specific
    if (answers.gender === 'Female') {
      md += `## Female Health\n\n`;
      if (answers.female_hormones && answers.female_hormones.length > 0) {
        md += `**Hormone Symptoms:**\n`;
        answers.female_hormones.forEach(item => md += `- ${item}\n`);
        md += `\n`;
      }
      md += `**Menstrual Cycle:**\n${answers.cycle || 'N/A'}\n\n`;
      md += `**Birth Control:**\n${answers.birth_control || 'N/A'}\n\n`;
    }

    if (answers.gender === 'Male') {
      md += `## Male Health\n\n`;
      if (answers.male_hormones && answers.male_hormones.length > 0) {
        md += `**Hormone Symptoms:**\n`;
        answers.male_hormones.forEach(item => md += `- ${item}\n`);
        md += `\n`;
      }
    }

    // Additional Info
    md += `## Additional Information\n\n`;
    md += `${answers.additional_info || 'None provided'}\n\n`;

    md += `---\n\n`;
    md += `*Submitted: ${new Date().toLocaleString()}*\n`;

    return md;
  };

  const submitForm = async () => {
    setIsSubmitting(true);

    try {
      const blueprint = formatAnswersAsMarkdown();
      const clientName = answers.name || 'Unknown';
      const date = new Date().toISOString().split('T')[0];
      const filename = `${clientName.replace(/\s+/g, '_')}_HealthBlueprint_${date}.md`;

      const response = await fetch('/api/send-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientEmail: answers.email,
          clientName: clientName,
          blueprint: blueprint,
          filename: filename
        })
      });

      setIsComplete(true);
      setMessages(prev => [...prev, {
        type: 'ai',
        text: `Your Health Blueprint has been submitted! Cezary will review it and be in touch. You can download a copy below.`
      }]);
      setMessages(prev => [...prev, { type: 'download', blueprint, filename }]);

    } catch (err) {
      console.error(err);
      const blueprint = formatAnswersAsMarkdown();
      const clientName = answers.name || 'Unknown';
      const date = new Date().toISOString().split('T')[0];
      const filename = `${clientName.replace(/\s+/g, '_')}_HealthBlueprint_${date}.md`;

      setMessages(prev => [...prev, {
        type: 'ai',
        text: `Submission complete. Download your Health Blueprint below.`
      }]);
      setMessages(prev => [...prev, { type: 'download', blueprint, filename }]);
      setIsComplete(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadBlueprint = (blueprint, filename) => {
    const blob = new Blob([blueprint], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentStepData = conversationFlow[currentStep];
  const progress = conversationFlow.length > 0 ? (currentStep / (conversationFlow.length - 1)) * 100 : 0;

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,400&family=Space+Mono:wght@400;700&display=swap');

        :root {
          --color-bg: #0a0d0b;
          --color-bg-elevated: #0f1310;
          --color-surface: #151a16;
          --color-surface-hover: #1c221d;
          --color-border: #2a332c;
          --color-border-subtle: #1e2620;
          --color-text-primary: #f5f2ed;
          --color-text-secondary: #a8a299;
          --color-text-tertiary: #6b665e;
          --color-accent: #7db07f;
          --color-accent-hover: #92c294;
          --color-accent-subtle: rgba(125, 176, 127, 0.1);
          --color-warm: #c9a07a;
          --font-display: 'Outfit', sans-serif;
          --font-body: 'DM Sans', sans-serif;
          --font-mono: 'Space Mono', monospace;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: var(--font-body);
          background-color: var(--color-bg);
          color: var(--color-text-primary);
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }

        .bg-animation {
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 100%;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .holistic-orb {
          position: absolute;
          width: 700px; height: 700px;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, rgba(125, 176, 127, 0.12) 0%, rgba(106, 158, 148, 0.06) 40%, transparent 70%);
          border-radius: 50%;
          filter: blur(80px);
          animation: orbBreathe 8s ease-in-out infinite;
          opacity: 0.5;
        }

        @keyframes orbBreathe {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
          50% { transform: translate(-50%, -50%) scale(1.12); opacity: 0.6; }
        }

        .orb-secondary {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.25;
        }

        .orb-1 {
          width: 350px; height: 350px;
          top: 15%; left: 8%;
          background: radial-gradient(circle, rgba(106, 158, 148, 0.3) 0%, transparent 70%);
          animation: orbFloat1 14s ease-in-out infinite;
        }

        .orb-2 {
          width: 280px; height: 280px;
          bottom: 15%; right: 12%;
          background: radial-gradient(circle, rgba(201, 160, 122, 0.25) 0%, transparent 70%);
          animation: orbFloat2 16s ease-in-out infinite;
        }

        @keyframes orbFloat1 {
          0%, 100% { transform: translate(0, 0); }
          33% { transform: translate(25px, -15px); }
          66% { transform: translate(-15px, 10px); }
        }

        @keyframes orbFloat2 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-30px, -25px); }
        }

        .chat-container {
          position: relative;
          z-index: 1;
          max-width: 800px;
          margin: 0 auto;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .chat-header {
          position: sticky;
          top: 0;
          background: rgba(10, 13, 11, 0.9);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--color-border-subtle);
          padding: 16px 24px;
          z-index: 10;
        }

        .chat-header-content {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 44px; height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-icon img {
          width: 44px;
          height: 44px;
          object-fit: contain;
          filter: invert(1);
        }

        .chat-title {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 1.125rem;
        }

        .chat-subtitle {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
          font-family: var(--font-mono);
        }

        .progress-bar {
          height: 3px;
          background: var(--color-border);
          margin-top: 12px;
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--color-accent);
          transition: width 0.3s ease;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .message {
          max-width: 85%;
          animation: fadeInUp 0.3s ease-out;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .message-ai { align-self: flex-start; }
        .message-user { align-self: flex-end; }

        .message-bubble {
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 0.9375rem;
          line-height: 1.5;
        }

        .message-ai .message-bubble {
          background: var(--color-surface);
          border: 1px solid var(--color-border-subtle);
          border-bottom-left-radius: 4px;
        }

        .message-user .message-bubble {
          background: var(--color-accent);
          color: var(--color-bg);
          border-bottom-right-radius: 4px;
        }

        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 12px 16px;
          background: var(--color-surface);
          border: 1px solid var(--color-border-subtle);
          border-radius: 18px;
          border-bottom-left-radius: 4px;
          width: fit-content;
        }

        .typing-dot {
          width: 8px; height: 8px;
          background: var(--color-text-tertiary);
          border-radius: 50%;
          animation: typingBounce 1.4s infinite;
        }

        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }

        .input-area {
          position: sticky;
          bottom: 0;
          background: rgba(10, 13, 11, 0.95);
          backdrop-filter: blur(20px);
          border-top: 1px solid var(--color-border-subtle);
          padding: 16px 24px;
          max-height: 55vh;
          overflow-y: auto;
        }

        .input-container {
          display: flex;
          gap: 12px;
          align-items: flex-end;
        }

        .text-input {
          flex: 1;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 14px;
          padding: 12px 16px;
          font-family: var(--font-body);
          font-size: 0.9375rem;
          color: var(--color-text-primary);
          resize: none;
          outline: none;
          transition: border-color 0.2s;
        }

        .text-input:focus { border-color: var(--color-accent); }
        .text-input::placeholder { color: var(--color-text-tertiary); }

        .send-button {
          background: var(--color-accent);
          color: var(--color-bg);
          border: none;
          border-radius: 12px;
          width: 44px; height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .send-button:hover { background: var(--color-accent-hover); }
        .send-button:disabled { opacity: 0.5; cursor: not-allowed; }

        .options-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .option-button {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 100px;
          padding: 10px 16px;
          font-family: var(--font-body);
          font-size: 0.875rem;
          color: var(--color-text-primary);
          cursor: pointer;
          transition: all 0.2s;
        }

        .option-button:hover {
          background: var(--color-surface-hover);
          border-color: var(--color-accent);
        }

        .multiselect-container { margin-top: 8px; }

        .multiselect-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 35vh;
          overflow-y: auto;
          padding-right: 8px;
        }

        .multiselect-option {
          display: flex;
          align-items: center;
          gap: 10px;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 10px;
          padding: 10px 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .multiselect-option:hover { background: var(--color-surface-hover); }

        .multiselect-option.selected {
          background: var(--color-accent-subtle);
          border-color: var(--color-accent);
        }

        .multiselect-checkbox {
          width: 18px; height: 18px;
          border: 2px solid var(--color-border);
          border-radius: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .multiselect-option.selected .multiselect-checkbox {
          background: var(--color-accent);
          border-color: var(--color-accent);
        }

        .multiselect-label {
          font-size: 0.875rem;
          color: var(--color-text-primary);
        }

        .confirm-selection {
          margin-top: 12px;
          display: flex;
          gap: 10px;
        }

        .action-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--color-accent);
          color: var(--color-bg);
          border: none;
          border-radius: 100px;
          padding: 12px 24px;
          font-family: var(--font-display);
          font-weight: 500;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .action-button:hover {
          background: var(--color-accent-hover);
          transform: translateY(-2px);
        }

        .action-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .action-button.secondary {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          color: var(--color-text-primary);
        }

        .action-button.secondary:hover {
          background: var(--color-surface-hover);
          border-color: var(--color-accent);
        }

        .multiselect-grid::-webkit-scrollbar,
        .input-area::-webkit-scrollbar { width: 6px; }

        .multiselect-grid::-webkit-scrollbar-track,
        .input-area::-webkit-scrollbar-track {
          background: var(--color-surface);
          border-radius: 3px;
        }

        .multiselect-grid::-webkit-scrollbar-thumb,
        .input-area::-webkit-scrollbar-thumb {
          background: var(--color-border);
          border-radius: 3px;
        }

        .spinner {
          width: 18px; height: 18px;
          border: 2px solid var(--color-bg);
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 640px) {
          .messages-area { padding: 16px; }
          .message { max-width: 92%; }
          .multiselect-grid { max-height: 30vh; }
        }
      `}</style>

      <div className="bg-animation">
        <div className="holistic-orb"></div>
        <div className="orb-secondary orb-1"></div>
        <div className="orb-secondary orb-2"></div>
      </div>

      <div className="chat-container">
        <header className="chat-header">
          <div className="chat-header-content">
            <div className="logo-icon">
              <img src="/logo.png" alt="Awake Strong" />
            </div>
            <div>
              <div className="chat-title">Health Blueprint Intake</div>
              <div className="chat-subtitle">AWAKE STRONG</div>
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{width: `${progress}%`}} />
          </div>
        </header>

        <div className="messages-area">
          {messages.map((msg, idx) => (
            <React.Fragment key={idx}>
              {msg.type === 'ai' && (
                <div className="message message-ai">
                  <div className="message-bubble">{msg.text}</div>
                </div>
              )}
              {msg.type === 'user' && (
                <div className="message message-user">
                  <div className="message-bubble">{msg.text}</div>
                </div>
              )}
              {msg.type === 'action' && msg.action === 'start' && (
                <div className="message message-ai">
                  <button className="action-button" onClick={handleStart}>
                    Start Assessment
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              )}
              {msg.type === 'download' && (
                <div className="message message-ai">
                  <button
                    className="action-button"
                    onClick={() => downloadBlueprint(msg.blueprint, msg.filename)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Download Health Blueprint
                  </button>
                </div>
              )}
            </React.Fragment>
          ))}

          {isTyping && (
            <div className="message message-ai">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          {currentStepData?.type === 'text' && !isTyping && (
            <form onSubmit={handleTextSubmit} className="input-container">
              <input
                type="text"
                className="text-input"
                placeholder="Type your answer..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                autoFocus
              />
              <button type="submit" className="send-button" disabled={!inputValue.trim()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </form>
          )}

          {currentStepData?.type === 'textarea' && !isTyping && (
            <form onSubmit={handleTextSubmit} className="input-container">
              <textarea
                className="text-input"
                placeholder="Share your thoughts..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                rows={3}
                autoFocus
              />
              <button type="submit" className="send-button" disabled={!inputValue.trim()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </form>
          )}

          {currentStepData?.type === 'select' && !isTyping && (
            <div className="options-grid">
              {currentStepData.options.map((option, idx) => (
                <button
                  key={idx}
                  className="option-button"
                  onClick={() => handleSelectOption(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {currentStepData?.type === 'multiselect' && !isTyping && (
            <MultiSelectInput
              options={currentStepData.options}
              onConfirm={handleMultiSelect}
              allowSkip={currentStepData.allowSkip}
            />
          )}

          {currentStepData?.type === 'complete' && !isTyping && !isComplete && (
            <button
              className="action-button"
              onClick={submitForm}
              disabled={isSubmitting}
              style={{width: '100%', justifyContent: 'center'}}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner"></div>
                  Submitting...
                </>
              ) : (
                <>
                  Submit Health Blueprint
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </>
              )}
            </button>
          )}

          {isTyping && (
            <div style={{textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '0.875rem'}}>
              Loading...
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MultiSelectInput({ options, onConfirm, allowSkip }) {
  const [selected, setSelected] = useState([]);

  const toggleOption = (option) => {
    setSelected(prev =>
      prev.includes(option)
        ? prev.filter(o => o !== option)
        : [...prev, option]
    );
  };

  return (
    <div className="multiselect-container">
      <div className="multiselect-grid">
        {options.map((option, idx) => (
          <div
            key={idx}
            className={`multiselect-option ${selected.includes(option) ? 'selected' : ''}`}
            onClick={() => toggleOption(option)}
          >
            <div className="multiselect-checkbox">
              {selected.includes(option) && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </div>
            <span className="multiselect-label">{option}</span>
          </div>
        ))}
      </div>
      <div className="confirm-selection">
        <button className="action-button" onClick={() => onConfirm(selected)}>
          Continue
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
        {allowSkip && (
          <button className="action-button secondary" onClick={() => onConfirm([])}>
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
