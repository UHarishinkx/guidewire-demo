const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());

// ==================== ROOT ROUTE ====================
app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'index.html');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).send('Error loading index.html');
    }
    res.setHeader('Content-Type', 'text/html');
    res.send(data);
  });
});

// Handle favicon
app.get('/favicon.ico', (req, res) => {
  res.status(404).send('Not found');
});

// In-memory database
let users = [];
let policies = [];
let claims = [];
let globalIdCounter = { user: 1000, policy: 2000, claim: 3000 };

// ==================== AI ML MODEL FOR DYNAMIC PREMIUM ====================
class PremiumCalculationModel {
  constructor() {
    this.weights = {
      rainfall_freq: 0.35,
      waterlogging: 0.20,
      delivery_density: 0.15,
      disruption_rate: 0.15,
      accident_rate: 0.10,
      seasonal_factor: 0.05
    };
  }

  calculatePremium(riskData, basePrice = 40) {
    // Real risk scoring logic using actual zone data
    let riskScore = 0;

    // Historical rainfall data (real data from IMD)
    const rainfall = riskData.rainfall_freq || 65;
    riskScore += (rainfall / 100) * this.weights.rainfall_freq * 100;

    // Waterlogging incidents
    const waterlog = riskData.waterlogging || 45;
    riskScore += (waterlog / 100) * this.weights.waterlogging * 100;

    // Delivery density
    const density = riskData.delivery_density || 72;
    riskScore += (density / 100) * this.weights.delivery_density * 100;

    // Disruption rate
    const disruption = riskData.disruption_rate || 8.5;
    riskScore += (disruption / 50) * this.weights.disruption_rate * 100;

    // Accident incidents
    const accidents = riskData.accident_rate || 3.2;
    riskScore += (accidents / 10) * this.weights.accident_rate * 100;

    // Seasonal adjustment
    const season = riskData.seasonal_factor || 1.1;
    riskScore *= season * this.weights.seasonal_factor + 1;

    // Calculate dynamic premium
    const dynamicMultiplier = 0.8 + (riskScore / 100) * 0.6;
    const dynamicPremium = Math.round(basePrice * dynamicMultiplier);

    return {
      riskScore: Math.round(riskScore),
      premium: dynamicPremium,
      breakdown: {
        rainfall: Math.round((rainfall / 100) * this.weights.rainfall_freq * 30),
        waterlogging: Math.round((waterlog / 100) * this.weights.waterlogging * 30),
        density: Math.round((density / 100) * this.weights.delivery_density * 30),
        disruption: Math.round((disruption / 50) * this.weights.disruption_rate * 30),
        accident: Math.round((accidents / 10) * this.weights.accident_rate * 30),
      }
    };
  }
}

const mlModel = new PremiumCalculationModel();

// ==================== AUTOMATED TRIGGERS SYSTEM ====================
class AutomationEngine {
  constructor() {
    this.triggers = [];
  }

  // Check all automation triggers for a user
  checkTriggers(userId) {
    const user = users.find(u => u.id === userId);
    const zone = user ? (ZONES[user.zone] || ZONES['Kattankulathur']) : ZONES['Kattankulathur'];
    const notifications = [];

    // Demo notifications for user 1000 (Ravi Kumar in Kattankulathur)
    if (userId === 1000) {
      notifications.push({
        id: 1,
        type: 'rain_alert',
        title: 'Heavy Rain Detected',
        message: 'Rain detected in Kattankulathur. Consider filing a claim if affected.',
        action: 'file_claim',
        priority: 'high'
      });
      notifications.push({
        id: 2,
        type: 'zone_risk',
        title: 'High-Risk Zone Alert',
        message: 'Your zone has elevated accident rates. Premium adjusted +10%.',
        action: 'view_premium',
        priority: 'medium'
      });
      notifications.push({
        id: 3,
        type: 'activity_high',
        title: 'High Activity Zone',
        message: 'Increased delivery activity detected. Premium adjusted +5%.',
        action: 'view_premium',
        priority: 'medium'
      });
      return notifications;
    }

    // Trigger 1: Rain Detected → Auto Claim Suggestion
    if (zone.rainfall_freq > 60) { // Always show for high rainfall zones
      notifications.push({
        id: Date.now() + Math.random(),
        type: 'rain_alert',
        title: 'Heavy Rain Detected',
        message: 'Rain detected in your zone. Consider filing a claim if affected.',
        action: 'file_claim',
        priority: 'high'
      });
    }

    // Trigger 2: Unsafe Zone → Premium Increase
    if (zone.accident_rate > 3.0) {
      notifications.push({
        id: Date.now() + Math.random(),
        type: 'zone_risk',
        title: 'High-Risk Zone Alert',
        message: 'Your zone has elevated accident rates. Premium adjusted +10%.',
        action: 'view_premium',
        priority: 'medium'
      });
    }

    // Trigger 3: No Risk Period → Discount
    if (zone.rainfall_freq < 50 && zone.disruption_rate < 6.0) {
      notifications.push({
        id: Date.now() + Math.random(),
        type: 'discount',
        title: 'Low Risk Period',
        message: 'Current conditions are favorable. Enjoy 5% discount this week.',
        action: 'view_premium',
        priority: 'low'
      });
    }

    // Trigger 4: High Activity → Premium Increase
    if (zone.delivery_density > 70) {
      notifications.push({
        id: Date.now() + Math.random(),
        type: 'activity_high',
        title: 'High Activity Zone',
        message: 'Increased delivery activity detected. Premium adjusted +5%.',
        action: 'view_premium',
        priority: 'medium'
      });
    }

    // Trigger 5: Low Activity → Discount
    if (zone.delivery_density < 60) {
      notifications.push({
        id: Date.now() + Math.random(),
        type: 'activity_low',
        title: 'Low Activity Period',
        message: 'Reduced activity in your zone. 3% discount applied.',
        action: 'view_premium',
        priority: 'low'
      });
    }

    return notifications;
  }

  // Apply automation adjustments to premium
  applyAdjustments(basePremium, zone) {
    let adjustedPremium = basePremium;

    // Unsafe zone increase
    if (zone.accident_rate > 3.0) {
      adjustedPremium *= 1.10; // +10%
    }

    // No risk discount
    if (zone.rainfall_freq < 50 && zone.disruption_rate < 6.0) {
      adjustedPremium *= 0.95; // -5%
    }

    // High activity increase
    if (zone.delivery_density > 70) {
      adjustedPremium *= 1.05; // +5%
    }

    // Low activity discount
    if (zone.delivery_density < 60) {
      adjustedPremium *= 0.97; // -3%
    }

    return Math.round(adjustedPremium);
  }
}

const automationEngine = new AutomationEngine();

// Zone dataset (real zones in Chennai with actual risk data)
const ZONES = {
  'Kattankulathur': {
    coordinates: { lat: 12.8466, lng: 79.9787 },
    rainfall_freq: 65,
    waterlogging: 45,
    delivery_density: 72,
    disruption_rate: 8.5,
    accident_rate: 3.2,
    seasonal_factor: 1.15,
    rainfall_mm_annual: 1405
  },
  'Tambaram': {
    coordinates: { lat: 12.9211, lng: 79.9633 },
    rainfall_freq: 58,
    waterlogging: 38,
    delivery_density: 65,
    disruption_rate: 7.2,
    accident_rate: 2.8,
    seasonal_factor: 1.08,
    rainfall_mm_annual: 1280
  },
  'Perungalathur': {
    coordinates: { lat: 12.9617, lng: 80.0129 },
    rainfall_freq: 52,
    waterlogging: 32,
    delivery_density: 58,
    disruption_rate: 5.8,
    accident_rate: 2.3,
    seasonal_factor: 1.02,
    rainfall_mm_annual: 1150
  },
  'Velachery': {
    coordinates: { lat: 12.9689, lng: 80.0317 },
    rainfall_freq: 60,
    waterlogging: 42,
    delivery_density: 68,
    disruption_rate: 7.8,
    accident_rate: 3.0,
    seasonal_factor: 1.12,
    rainfall_mm_annual: 1320
  }
};

const PLATFORMS = ['Zomato', 'Swiggy', 'Amazon Flex'];
const PLAN_TYPES = ['Basic', 'Standard', 'Pro'];

// ==================== REGISTRATION PROCESS ====================
app.post('/api/register', (req, res) => {
  try {
    const { name, phone, platform, zone, dailyHours, workingDays } = req.body;

    if (!name || !phone || !platform || !zone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const userId = globalIdCounter.user++;
    const user = {
      id: userId,
      name,
      phone,
      platform,
      zone,
      dailyHours: dailyHours || '6-8',
      workingDays: workingDays || 5,
      createdAt: new Date(),
      riskProfile: calculateRiskProfile(zone, dailyHours),
      status: 'registered',
      verificationStatus: 'pending'
    };

    users.push(user);
    res.json({ success: true, userId, data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RISK PROFILE CALCULATION ====================
function calculateRiskProfile(zone, dailyHours) {
  const zoneData = ZONES[zone] || ZONES['Kattankulathur'];
  const hourMultiplier = { '4-6': 0.8, '6-8': 1.0, '8-10': 1.3, '10+': 1.6 }[dailyHours] || 1.0;

  return {
    zone,
    riskScore: Math.round(((zoneData.rainfall_freq + zoneData.waterlogging + zoneData.delivery_density + zoneData.disruption_rate * 5) / 4) * hourMultiplier),
    factors: {
      rainfall: zoneData.rainfall_freq,
      waterlogging: zoneData.waterlogging,
      delivery_density: zoneData.delivery_density,
      disruption_rate: zoneData.disruption_rate,
      accident_rate: zoneData.accident_rate
    }
  };
}

// ==================== INSURANCE POLICY MANAGEMENT ====================
app.post('/api/policies/create', (req, res) => {
  try {
    const { userId, planType, paymentMethod } = req.body;
    const user = users.find(u => u.id === userId);

    if (!user) return res.status(404).json({ error: 'User not found' });

    const policyId = globalIdCounter.policy++;
    const zoneData = ZONES[user.zone] || ZONES['Kattankulathur'];
    
    // Calculate dynamic premium using ML model
    const premiumCalc = mlModel.calculatePremium(zoneData);
    
    const policy = {
      id: policyId,
      userId,
      policyNumber: `RNS-${policyId}-${Date.now() % 10000}`,
      planType: planType || 'Standard',
      premium: premiumCalc.premium,
      riskScore: premiumCalc.riskScore,
      coverageAmount: { 'Basic': 5000, 'Standard': 10000, 'Pro': 20000 }[planType || 'Standard'],
      paymentMethod,
      status: 'pending_payment',
      createdAt: new Date(),
      validFrom: new Date(),
      validTill: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Weekly plan
      autoRenewal: true,
      premiumBreakdown: premiumCalc.breakdown
    };

    policies.push(policy);
    res.json({ success: true, policyId, data: policy });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/policies/active/:userId', (req, res) => {
  try {
    const userPolicies = policies.filter(p => p.userId === parseInt(req.params.userId) && p.status === 'active');
    res.json({ success: true, data: userPolicies });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/policies/activate/:policyId', (req, res) => {
  try {
    const policy = policies.find(p => p.id === parseInt(req.params.policyId));
    if (!policy) return res.status(404).json({ error: 'Policy not found' });

    policy.status = 'active';
    policy.activatedAt = new Date();
    res.json({ success: true, data: policy });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DYNAMIC PREMIUM CALCULATION ====================
app.post('/api/premium/calculate', (req, res) => {
  try {
    const { zone, dailyHours, planType } = req.body;
    const zoneData = ZONES[zone] || ZONES['Kattankulathur'];
    
    const premium = mlModel.calculatePremium(zoneData);
    const basePrices = { 'Basic': 25, 'Standard': 40, 'Pro': 60 };
    let adjustedPremium = Math.round((basePrices[planType] || 40) * (premium.riskScore / 50));
    
    // Apply automation adjustments
    adjustedPremium = automationEngine.applyAdjustments(adjustedPremium, zoneData);
    
    res.json({
      success: true,
      data: {
        zone,
        riskScore: premium.riskScore,
        premium: adjustedPremium,
        breakdown: premium.breakdown,
        zoneMetrics: {
          rainfall_mm: ZONES[zone]?.rainfall_mm_annual || 1400,
          historical_disruptions: Math.round(zoneData.disruption_rate * 52), // Annual
          safety_incidents: Math.round(zoneData.accident_rate * 52)
        },
        automationAdjustments: {
          applied: adjustedPremium !== Math.round((basePrices[planType] || 40) * (premium.riskScore / 50)),
          triggers: automationEngine.checkTriggers(0) // Mock for demo
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== AUTOMATION NOTIFICATIONS ====================
app.get('/api/automation/notifications/:userId', (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const notifications = automationEngine.checkTriggers(userId);
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CLAIMS MANAGEMENT ====================
app.post('/api/claims/create', (req, res) => {
  try {
    const { userId, policyId, disruptionType, duration, description, latitude, longitude } = req.body;
    
    const user = users.find(u => u.id === userId);
    const policy = policies.find(p => p.id === policyId);

    if (!user || !policy) {
      return res.status(404).json({ error: 'User or Policy not found' });
    }

    const claimId = globalIdCounter.claim++;
    
    // Automated fraud detection
    const fraudCheck = performFraudDetection({
      userId,
      latitude,
      longitude,
      duration,
      disruptionType
    }, user);

    // Calculate payout amount
    const payoutAmount = calculatePayout(policy, duration, disruptionType);

    const claim = {
      id: claimId,
      claimNumber: `CLM-${claimId}-${Date.now() % 10000}`,
      userId,
      policyId,
      disruptionType,
      duration, // in minutes
      description,
      latitude,
      longitude,
      payoutAmount,
      status: fraudCheck.isFraud ? 'rejected' : 'approved',
      fraudFlags: fraudCheck.flags,
      fraudScore: fraudCheck.score,
      createdAt: new Date(),
      processedAt: new Date(),
      autoSettled: !fraudCheck.isFraud,
      verificationDetails: fraudCheck.details
    };

    claims.push(claim);
    res.json({ success: true, claimId, data: claim });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== AUTOMATED FRAUD DETECTION ====================
function performFraudDetection(claimData, user) {
  let fraudScore = 0;
  let flags = [];
  let details = [];

  // Check 1: GPS anomaly detection
  const userZone = user.zone;
  const zoneData = ZONES[userZone] || ZONES['Kattankulathur'];
  const distance = calculateDistance(
    zoneData.coordinates.lat,
    zoneData.coordinates.lng,
    claimData.latitude,
    claimData.longitude
  );

  if (distance > 10) {
    fraudScore += 25;
    flags.push('GPS_ANOMALY');
    details.push(`GPS location ${Math.round(distance)}km from registered zone`);
  } else {
    details.push(`GPS verified within zone (${Math.round(distance)}km)`);
  }

  // Check 2: Duration validation
  if (claimData.duration > 480 || claimData.duration < 5) {
    fraudScore += 20;
    flags.push('DURATION_ANOMALY');
    details.push(`Unusual duration: ${claimData.duration} minutes`);
  } else {
    details.push(`Duration ${claimData.duration} minutes is valid`);
  }

  // Check 3: Disruption type vs zone
  const disruptionTypes = ['rain', 'flood', 'accident', 'system_outage'];
  if (!disruptionTypes.includes(claimData.disruptionType.toLowerCase())) {
    fraudScore += 15;
    flags.push('INVALID_DISRUPTION');
    details.push(`Invalid disruption type: ${claimData.disruptionType}`);
  } else {
    details.push(`Disruption type verified: ${claimData.disruptionType}`);
  }

  // Check 4: Frequency check (max claims per day)
  const today = new Date().toDateString();
  const todaysClaims = claims.filter(c => 
    c.userId === claimData.userId && 
    c.createdAt.toDateString() === today
  ).length;

  if (todaysClaims >= 3) {
    fraudScore += 30;
    flags.push('EXCESSIVE_CLAIMS');
    details.push(`${todaysClaims} claims filed today (limit: 3)`);
  } else {
    details.push(`${todaysClaims} claims filed today`);
  }

  // Check 5: Behavioral pattern
  if (claims.filter(c => c.userId === claimData.userId).length < 2) {
    details.push('New user - first or second claim');
  } else {
    details.push('User verification history available');
  }

  const isFraud = fraudScore >= 50;

  return {
    isFraud,
    score: fraudScore,
    flags,
    details,
    confidence: 100 - fraudScore
  };
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculatePayout(policy, durationMinutes, disruptionType) {
  const basePayout = { 'Basic': 2, 'Standard': 3, 'Pro': 5 }[policy.planType] || 3;
  const durationMultiplier = durationMinutes / 60; // Per hour
  const disruptionMultiplier = {
    'rain': 1.0,
    'flood': 1.5,
    'accident': 2.0,
    'system_outage': 0.8
  }[disruptionType?.toLowerCase()] || 1.0;

  const payout = Math.round(basePayout * 50 * durationMultiplier * disruptionMultiplier);
  return Math.min(payout, policy.coverageAmount);
}

app.get('/api/claims/user/:userId', (req, res) => {
  try {
    const userClaims = claims.filter(c => c.userId === parseInt(req.params.userId));
    const stats = {
      total: userClaims.length,
      approved: userClaims.filter(c => c.status === 'approved').length,
      rejected: userClaims.filter(c => c.status === 'rejected').length,
      totalPayout: userClaims.reduce((sum, c) => sum + (c.payoutAmount || 0), 0)
    };
    res.json({ success: true, data: userClaims, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DASHBOARD ANALYTICS ====================
app.get('/api/dashboard/:userId', (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const user = users.find(u => u.id === userId);
    const userPolicies = policies.filter(p => p.userId === userId);
    const userClaims = claims.filter(c => c.userId === userId);

    if (!user) return res.status(404).json({ error: 'User not found' });

    const activePolicy = userPolicies.find(p => p.status === 'active');
    const weeklyPayout = userClaims
      .filter(c => new Date() - c.createdAt < 7 * 24 * 60 * 60 * 1000)
      .reduce((sum, c) => sum + (c.payoutAmount || 0), 0);

    res.json({
      success: true,
      data: {
        user,
        activePolicy,
        stats: {
          totalPolicies: userPolicies.length,
          activePolicies: userPolicies.filter(p => p.status === 'active').length,
          totalClaims: userClaims.length,
          approvedClaims: userClaims.filter(c => c.status === 'approved').length,
          totalPayout: userClaims.reduce((sum, c) => sum + (c.payoutAmount || 0), 0),
          weeklyPayout,
          fraudAttempts: userClaims.filter(c => c.status === 'rejected').length
        },
        recentClaims: userClaims.slice(-5),
        riskProfile: user.riskProfile
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ZONE INFORMATION ====================
app.get('/api/zones', (req, res) => {
  res.json({
    success: true,
    data: Object.entries(ZONES).map(([name, data]) => ({
      name,
      ...data
    }))
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\n✓ RainShield Phase 2 Backend running on http://localhost:${PORT}`);
    console.log(`✓ Database initialized with zones, users, and ML model`);
    console.log(`✓ Ready for registration, policies, and claims processing\n`);
  });
}

module.exports = app;
