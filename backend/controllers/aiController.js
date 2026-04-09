/**
 * controllers/aiController.js - AI Planner Controller
 * 
 * WHAT: Generates AI-powered daily/weekly schedules using Hugging Face's free inference API.
 * HOW:  Fetches user's pending tasks → builds a structured prompt → calls HF API →
 *       parses the response → saves as AIPlan → returns to client.
 * WHY:  Provides the core AI feature without paid API costs; uses smart fallback generation
 *       when HF API is unavailable or rate-limited.
 */

const Task = require('../models/Task');
const AIPlan = require('../models/AIPlan');
const { asyncHandler } = require('../middleware/errorHandler');

// ─── Hugging Face API Call ────────────────────────────────────────────────────
const callHuggingFaceAPI = async (prompt) => {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;

  if (!HF_API_KEY || HF_API_KEY === 'hf_your_huggingface_api_key_here') {
    return null; // Will trigger smart local fallback
  }

  try {
    const response = await fetch(
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 1200,
            temperature: 0.7,
            return_full_text: false,
            do_sample: true,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HF API Error:', response.status, errorText);
      return null;
    }

    const data = await response.json();
    if (Array.isArray(data) && data[0]?.generated_text) {
      return data[0].generated_text;
    }
    return null;
  } catch (err) {
    console.error('HF API call failed:', err.message);
    return null;
  }
};

// ─── Smart Local Plan Generator (Fallback) ────────────────────────────────────
const generateSmartLocalPlan = (tasks, planType, workStart = 9, workEnd = 18) => {
  const priorityWeights = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
  const categoryColors = { Work: '🔵', Study: '🟣', Personal: '🟢', Health: '🔴', Finance: '🟡', Other: '⚪' };

  // Sort tasks by priority and deadline
  const sortedTasks = [...tasks].sort((a, b) => {
    const pa = priorityWeights[a.priority] || 2;
    const pb = priorityWeights[b.priority] || 2;
    if (pa !== pb) return pb - pa;
    if (a.deadline && b.deadline) return new Date(a.deadline) - new Date(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  const schedule = [];
  let currentHour = workStart;
  let currentMinute = 0;

  const addItem = (title, duration, type = 'task', taskId = null, category = 'Other', priority = 'Medium', notes = '') => {
    const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
    schedule.push({ time: timeStr, duration, taskId, taskTitle: title, category, priority, type, notes, completed: false });
    currentMinute += duration;
    while (currentMinute >= 60) { currentHour++; currentMinute -= 60; }
  };

  // Morning routine
  addItem('Morning Review & Planning', 15, 'review', null, 'Personal', 'Medium', 'Review your goals for the day');
  addItem('Quick exercise or stretch', 10, 'exercise', null, 'Health', 'Low', 'Light movement to energize your mind');

  // Urgent and High priority tasks first (peak focus time)
  const urgentTasks = sortedTasks.filter(t => ['Urgent', 'High'].includes(t.priority));
  const medLowTasks = sortedTasks.filter(t => ['Medium', 'Low'].includes(t.priority));

  let taskCount = 0;
  const maxTasks = planType === 'weekly' ? sortedTasks.length : Math.min(sortedTasks.length, 8);

  // Process urgent/high first
  for (const task of urgentTasks) {
    if (taskCount >= maxTasks || currentHour >= workEnd - 1) break;
    const duration = task.estimatedTime || 45;
    addItem(task.title, duration, 'task', task._id, task.category, task.priority,
      `${categoryColors[task.category] || '⚪'} Priority: ${task.priority}`);
    taskCount++;

    // Add focus break every 2 tasks
    if (taskCount % 2 === 0 && currentHour < workEnd - 1) {
      addItem('Focus Break', 10, 'break', null, 'Personal', 'Low', 'Rest your mind and hydrate');
    }
  }

  // Lunch break
  if (currentHour < 13 && currentHour >= 11) {
    const lunchHour = 12;
    currentHour = lunchHour;
    currentMinute = 0;
  }
  if (currentHour >= 11 && currentHour <= 13) {
    addItem('Lunch & Recharge', 60, 'meal', null, 'Health', 'Low', 'Step away from screens completely');
  }

  // Process medium/low tasks
  for (const task of medLowTasks) {
    if (taskCount >= maxTasks || currentHour >= workEnd - 1) break;
    const duration = task.estimatedTime || 30;
    addItem(task.title, duration, 'task', task._id, task.category, task.priority,
      `${categoryColors[task.category] || '⚪'} Priority: ${task.priority}`);
    taskCount++;

    if (taskCount % 3 === 0 && currentHour < workEnd - 1) {
      addItem('Short Break', 10, 'break', null, 'Personal', 'Low', 'Stretch and breathe');
    }
  }

  // End-of-day review
  if (currentHour < workEnd) {
    currentHour = workEnd - 1;
    currentMinute = 0;
    addItem('Daily Review & Next Day Prep', 30, 'review', null, 'Work', 'Medium',
      'Review completed tasks, update statuses, and prep for tomorrow');
  }

  const urgentCount = urgentTasks.length;
  const tips = [
    urgentCount > 0
      ? `You have ${urgentCount} high-priority task(s). Tackle them during your peak energy hours (9-11am).`
      : 'Great task balance! Maintain momentum by starting with the most impactful item.',
    'Use the Pomodoro technique: 25 min focused work + 5 min break for maximum productivity.',
    'Batch similar tasks together (e.g., all emails, all calls) to minimize context switching.',
    tasks.length > 5
      ? 'Your plate is full. Consider delegating or deferring lower-priority items.'
      : 'You have a manageable workload. Focus on quality over speed.',
    'Turn off notifications during focus blocks. Single-tasking beats multitasking every time.',
    'Drink water regularly — even mild dehydration reduces cognitive performance by 10-15%.',
    'If you feel stuck on a task, set a 5-minute timer and just START. Momentum builds itself.',
  ];

  const focusAreas = [];
  const categories = [...new Set(tasks.map(t => t.category))];
  categories.forEach(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    focusAreas.push(`${categoryColors[cat] || '⚪'} ${cat}: ${catTasks.length} task(s)`);
  });

  const completedThisWeek = 0;
  const estimatedScore = Math.min(95, 50 + (tasks.length > 0 ? Math.floor(40 * (1 / tasks.length)) : 40) + (urgentCount > 0 ? 5 : 10));

  const summary = `AI-optimized ${planType} plan generated for ${tasks.length} task(s). ` +
    `Your schedule prioritizes ${urgentCount > 0 ? 'urgent items and ' : ''}deep work blocks during peak hours. ` +
    `Estimated completion: ${Math.min(taskCount, maxTasks)} of ${tasks.length} tasks.`;

  return {
    schedule: schedule.filter(s => s.time),
    productivityTips: tips.slice(0, 5),
    focusAreas,
    estimatedProductivityScore: estimatedScore,
    summary,
    tasksAnalyzed: tasks.length,
  };
};

// ─── Parse AI text response into structured plan ──────────────────────────────
const parseAIResponse = (aiText, tasks, workStart = 9) => {
  try {
    const lines = aiText.split('\n').filter(l => l.trim());
    const schedule = [];
    const tips = [];

    let hour = workStart;
    let minute = 0;

    for (const line of lines) {
      const timeMatch = line.match(/(\d{1,2})[:\.]?(\d{2})?\s*(am|pm)?/i);
      const taskMatch = tasks.find(t => line.toLowerCase().includes(t.title.toLowerCase().substring(0, 10)));

      if (timeMatch) {
        let h = parseInt(timeMatch[1]);
        const m = parseInt(timeMatch[2] || '0');
        const period = timeMatch[3]?.toLowerCase();
        if (period === 'pm' && h !== 12) h += 12;
        if (period === 'am' && h === 12) h = 0;
        hour = h;
        minute = m;
      }

      if (line.match(/tip|suggest|recommend|advice|note/i)) {
        const tip = line.replace(/^[\-\*\d\.\s]+/, '').trim();
        if (tip.length > 10) tips.push(tip);
        continue;
      }

      if (taskMatch || line.match(/break|lunch|review|exercise/i)) {
        const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        const duration = taskMatch?.estimatedTime || (line.match(/lunch/i) ? 60 : line.match(/break/i) ? 10 : 30);
        const type = line.match(/break/i) ? 'break' : line.match(/lunch/i) ? 'meal' : line.match(/review/i) ? 'review' : 'task';
        const title = taskMatch?.title || line.replace(/^[\-\*\d\.\:\s]+/, '').trim().substring(0, 80);

        schedule.push({
          time: timeStr,
          duration,
          taskId: taskMatch?._id || null,
          taskTitle: title,
          category: taskMatch?.category || 'Other',
          priority: taskMatch?.priority || 'Medium',
          type,
          completed: false,
          notes: '',
        });

        minute += duration;
        while (minute >= 60) { hour++; minute -= 60; }
      }
    }

    return { schedule, tips };
  } catch {
    return { schedule: [], tips: [] };
  }
};

// ─── POST /api/ai/generate-plan ───────────────────────────────────────────────
exports.generatePlan = asyncHandler(async (req, res) => {
  const { planType = 'daily', date, useExisting = false } = req.body;

  const planDate = date ? new Date(date) : new Date();
  planDate.setHours(0, 0, 0, 0);

  // Check for existing plan today (optional)
  if (useExisting) {
    const tomorrow = new Date(planDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const existing = await AIPlan.findOne({
      user: req.user.id,
      planDate: { $gte: planDate, $lt: tomorrow },
      planType,
    }).sort({ createdAt: -1 });

    if (existing) {
      return res.status(200).json({ success: true, plan: existing, cached: true });
    }
  }

  // Fetch relevant tasks
  const taskQuery = {
    user: req.user.id,
    status: { $in: ['Todo', 'In Progress'] },
  };

  if (planType === 'daily') {
    const tomorrow = new Date(planDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekFromNow = new Date(planDate);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    taskQuery.$or = [
      { deadline: { $gte: planDate, $lte: weekFromNow } },
      { priority: { $in: ['Urgent', 'High'] } },
      { scheduledDate: { $gte: planDate, $lt: tomorrow } },
    ];
  }

  const tasks = await Task.find(taskQuery)
    .sort({ priority: -1, deadline: 1 })
    .limit(planType === 'weekly' ? 30 : 15)
    .lean();

  const workStart = req.user.preferences?.workHoursStart || 9;
  const workEnd = req.user.preferences?.workHoursEnd || 18;

  let planData;
  let rawAIResponse = '';
  let modelUsed = 'smart-local';

  // Build prompt for Hugging Face
  const taskList = tasks.map((t, i) =>
    `${i + 1}. "${t.title}" | Priority: ${t.priority} | Category: ${t.category} | Est: ${t.estimatedTime || 30}min${t.deadline ? ` | Due: ${new Date(t.deadline).toLocaleDateString()}` : ''}`
  ).join('\n');

  const prompt = `<s>[INST] You are a professional productivity coach and time management expert. Create an optimized ${planType} schedule.

Work hours: ${workStart}:00 to ${workEnd}:00
Tasks to schedule:
${taskList || 'No specific tasks — create a general productivity framework.'}

Respond with:
1. A time-blocked schedule (e.g., "09:00 - Task name (30 min)")  
2. Include breaks, lunch, and review time
3. List 4-5 specific productivity tips based on these tasks
4. Prioritize urgent/high priority tasks during peak hours (9-11am)

Format schedule as: HH:MM - Task description (duration min)
[/INST]`;

  // Try HF API first
  const aiResponse = await callHuggingFaceAPI(prompt);

  if (aiResponse && aiResponse.length > 50) {
    rawAIResponse = aiResponse;
    modelUsed = 'mistral-7b-instruct';
    const { schedule, tips } = parseAIResponse(aiResponse, tasks, workStart);

    if (schedule.length >= 3) {
      const localPlan = generateSmartLocalPlan(tasks, planType, workStart, workEnd);
      planData = {
        schedule: schedule.length >= 3 ? schedule : localPlan.schedule,
        productivityTips: tips.length >= 2 ? tips : localPlan.productivityTips,
        focusAreas: localPlan.focusAreas,
        estimatedProductivityScore: localPlan.estimatedProductivityScore,
        summary: `AI-generated ${planType} plan using Mistral-7B. ${localPlan.summary}`,
        tasksAnalyzed: tasks.length,
      };
    } else {
      planData = generateSmartLocalPlan(tasks, planType, workStart, workEnd);
    }
  } else {
    // Use smart local generator
    planData = generateSmartLocalPlan(tasks, planType, workStart, workEnd);
    rawAIResponse = 'Smart local generation used (HF API unavailable or key not configured)';
  }

  // Save plan to database
  const aiPlan = await AIPlan.create({
    user: req.user.id,
    planType,
    planDate,
    title: `${planType === 'daily' ? 'Daily' : 'Weekly'} AI Plan – ${planDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`,
    summary: planData.summary,
    schedule: planData.schedule,
    productivityTips: planData.productivityTips,
    focusAreas: planData.focusAreas,
    estimatedProductivityScore: planData.estimatedProductivityScore,
    tasksAnalyzed: planData.tasksAnalyzed,
    rawAIResponse,
    model: modelUsed,
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: `${planType === 'daily' ? 'Daily' : 'Weekly'} AI plan generated successfully!`,
    plan: aiPlan,
    modelUsed,
    aiEnabled: modelUsed !== 'smart-local',
  });
});

// ─── GET /api/ai/plans ─────────────────────────────────────────────────────────
exports.getPlans = asyncHandler(async (req, res) => {
  const { planType, page = 1, limit = 10 } = req.query;

  const query = { user: req.user.id };
  if (planType) query.planType = planType;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await AIPlan.countDocuments(query);

  const plans = await AIPlan.find(query)
    .sort({ planDate: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean({ virtuals: true });

  res.status(200).json({
    success: true,
    count: plans.length,
    total,
    page: parseInt(page),
    plans,
  });
});

// ─── GET /api/ai/plans/latest ──────────────────────────────────────────────────
exports.getLatestPlan = asyncHandler(async (req, res) => {
  const plan = await AIPlan.findOne({ user: req.user.id, isActive: true })
    .sort({ planDate: -1, createdAt: -1 })
    .lean({ virtuals: true });

  res.status(200).json({ success: true, plan });
});

// ─── GET /api/ai/plans/:id ─────────────────────────────────────────────────────
exports.getPlan = asyncHandler(async (req, res) => {
  const plan = await AIPlan.findOne({ _id: req.params.id, user: req.user.id }).lean({ virtuals: true });

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Plan not found.' });
  }

  res.status(200).json({ success: true, plan });
});

// ─── PATCH /api/ai/plans/:id/item/:itemId ─────────────────────────────────────
exports.togglePlanItem = asyncHandler(async (req, res) => {
  const plan = await AIPlan.findOne({ _id: req.params.id, user: req.user.id });

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Plan not found.' });
  }

  const item = plan.schedule.id(req.params.itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Schedule item not found.' });
  }

  item.completed = !item.completed;
  await plan.save();

  res.status(200).json({ success: true, plan });
});

// ─── POST /api/ai/plans/:id/feedback ──────────────────────────────────────────
exports.submitFeedback = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const plan = await AIPlan.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { feedback: { rating, comment: comment || '' } },
    { new: true }
  );

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Plan not found.' });
  }

  res.status(200).json({ success: true, message: 'Feedback submitted!', plan });
});

// ─── DELETE /api/ai/plans/:id ──────────────────────────────────────────────────
exports.deletePlan = asyncHandler(async (req, res) => {
  const plan = await AIPlan.findOneAndDelete({ _id: req.params.id, user: req.user.id });

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Plan not found.' });
  }

  res.status(200).json({ success: true, message: 'Plan deleted.' });
});
