export function computeWaterBalance({ ndvi, et0, rainfall, tempC, prevMoisturePct, langCode = 'en' }) {
  // Crop coefficient derived from Sentinel-2 NDVI vegetation vigor
  const kc = 0.45 + 0.85 * ndvi
  const heatMultiplier = 1 + Math.max(0, tempC - 28) * 0.022
  const cropEtc = Number((et0 * kc * heatMultiplier).toFixed(2))

  // Effective infiltration vs surface runoff
  const effectiveRain = rainfall > 28 ? 28 + (rainfall - 28) * 0.45 : rainfall
  const netWaterMm = Number((effectiveRain - cropEtc).toFixed(1))

  // Convert mm water balance into % change on a 120mm root-zone capacity
  const rootZoneCapacityMm = 120
  const rawMoisture = prevMoisturePct + (netWaterMm / rootZoneCapacityMm) * 100
  const moisturePct = Math.round(Math.max(12, Math.min(96, rawMoisture)))

  const washOffRisk = rainfall >= 22
  let status = 'optimal'
  let irrigationMm = 0

  if (washOffRisk) {
    status = 'warn'
  } else if (moisturePct < 38) {
    status = 'danger'
    irrigationMm = Math.round((55 - moisturePct) * 1.1)
  }

  const copy = {
    en: {
      optimal: {
        headline: 'Soil Water Is Good — No Need to Water Today',
        advice: `Root moisture is healthy at ${moisturePct}%. Save pump power and water today.`,
      },
      warn: {
        headline: 'Heavy Rain Coming — Do Not Water or Apply Fertilizer',
        advice: `${rainfall} mm rain expected. Wait 48 hours before putting fertilizer so rain does not wash it away.`,
      },
      danger: {
        headline: `Soil Is Dry (${moisturePct}%) — Give Light Water (${irrigationMm} mm)`,
        advice: `Hot weather (${tempC}°C) dried the roots. Water early morning or evening.`,
      },
    },
    kn: {
      optimal: {
        headline: 'ಮಣ್ಣಿನ ತೇವಾಂಶ ಉತ್ತಮವಾಗಿದೆ — ಇಂದು ನೀರು ಹಾಯಿಸಬೇಡಿ',
        advice: `ಬೇರು ವಲಯದ ತೇವಾಂಶ ${moisturePct}% ಸರಿಯಾಗಿದೆ. ಇಂದು ನೀರು ಮತ್ತು ವಿದ್ಯುತ್ ಉಳಿಸಿ.`,
      },
      warn: {
        headline: 'ಭಾರಿ ಮಳೆ ಬರಲಿದೆ — ನೀರು ಮತ್ತು ಗೊಬ್ಬರ ಹಾಕಬೇಡಿ',
        advice: `${rainfall} ಮಿ.ಮೀ ಮಳೆ ನಿರೀಕ್ಷೆ ಇದೆ. ಗೊಬ್ಬರ ಕೊಚ್ಚಿ ಹೋಗದಂತೆ 48 ಗಂಟೆ ಕಾಯಿರಿ.`,
      },
      danger: {
        headline: `ಮಣ್ಣು ಒಣಗಿದೆ (${moisturePct}%) — ${irrigationMm} ಮಿ.ಮೀ ನೀರು ಹಾಯಿಸಿ`,
        advice: `${tempC}°C ಬಿಸಿಲಿನಿಂದ ಬೇರು ಒಣಗಿದೆ. ಬೆಳಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ನೀರು ಹಾಯಿಸಿ.`,
      },
    },
    hi: {
      optimal: {
        headline: 'मिट्टी की नमी सही है — आज पानी न दें',
        advice: `जड़ की नमी ${moisturePct}% संतुलित है। आज पानी और बिजली बचाएँ।`,
      },
      warn: {
        headline: 'तेज़ बारिश आने वाली है — पानी और खाद रोकें',
        advice: `${rainfall} मिमी बारिश का अनुमान है। खाद बहने से बचाने के लिए 48 घंटे रुकें।`,
      },
      danger: {
        headline: `मिट्टी सूखी है (${moisturePct}%) — ${irrigationMm} मिमी सिंचाई करें`,
        advice: `${tempC}°C गर्मी से नमी कम हुई है। सुबह या शाम हल्का पानी दें।`,
      },
    },
    mr: {
      optimal: {
        headline: 'मातीतील ओलावा योग्य आहे — आज पाणी देऊ नका',
        advice: `मुळांजवळील ओलावा ${moisturePct}% चांगला आहे. आज पाणी व वीज वाचवा.`,
      },
      warn: {
        headline: 'मुसळधार पाऊस येणार — पाणी व खत देऊ नका',
        advice: `${rainfall} मिमी पावसाचा अंदाज आहे. खत वाहून जाऊ नये म्हणून 48 तास थांबा.`,
      },
      danger: {
        headline: `माती कोरडी आहे (${moisturePct}%) — ${irrigationMm} मिमी पाणी द्या`,
        advice: `${tempC}°C उष्णतेमुळे ओलावा कमी झाला आहे. सकाळी किंवा संध्याकाळी पाणी द्या.`,
      },
    },
    ta: {
      optimal: {
        headline: 'மண் ஈரப்பதம் நன்றாக உள்ளது — இன்று நீர் பாய்ச்ச வேண்டாம்',
        advice: `வேர் ஈரப்பதம் ${moisturePct}% சீராக உள்ளது. இன்று நீரையும் மின்சாரத்தையும் சேமிக்கவும்.`,
      },
      warn: {
        headline: 'கனமழை வரப்போகிறது — நீர் மற்றும் உரம் இட வேண்டாம்',
        advice: `${rainfall} மி.மீ மழை வாய்ப்பு. உரம் கரைந்து போகாமல் இருக்க 48 மணி நேரம் காத்திருக்கவும்.`,
      },
      danger: {
        headline: `மண் வறண்டுள்ளது (${moisturePct}%) — ${irrigationMm} மி.மீ நீர் பாய்ச்சவும்`,
        advice: `${tempC}°C வெயிலால் ஈரம் குறைந்துள்ளது. காலை அல்லது மாலையில் நீர் பாய்ச்சவும்.`,
      },
    },
  }

  const chosen = (copy[langCode] || copy.en)[status]
  const headline = chosen.headline
  const advice = chosen.advice

  const dayLabels = {
    en: { today: 'Today', prefix: 'D+' },
    kn: { today: 'ಇಂದು', prefix: 'ದಿನ+' },
    hi: { today: 'आज', prefix: 'दिन+' },
    mr: { today: 'आज', prefix: 'दिवस+' },
    ta: { today: 'இன்று', prefix: 'நாள்+' },
  }
  const dl = dayLabels[langCode] || dayLabels.en

  // Generate 7-day projected moisture trajectory for visualization
  const forecast7d = Array.from({ length: 7 }, (_, i) => {
    const dayRain = i === 0 ? rainfall : i === 2 ? Math.round(rainfall * 0.5) : i === 4 ? 6 : 0
    const drift = ((dayRain - cropEtc) / rootZoneCapacityMm) * 100
    const projected = Math.round(
      Math.max(15, Math.min(95, moisturePct + drift * (i * 0.45) - i * 1.4))
    )
    return {
      day: i === 0 ? dl.today : `${dl.prefix}${i}`,
      moisture: projected,
      rain: dayRain,
    }
  })

  return {
    kc: Number(kc.toFixed(2)),
    cropEtc,
    effectiveRain: Number(effectiveRain.toFixed(1)),
    netWaterMm,
    moisturePct,
    washOffRisk,
    status,
    headline,
    advice,
    irrigationMm,
    forecast7d,
  }
}

function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360
}

function angularDiffDeg(a, b) {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b))
  return diff > 180 ? 360 - diff : diff
}

export function computePestRadar({ windDirDeg, windSpeedKmh, humidityPct, symptomActive, farms }) {
  // Wind direction is meteorological "blowing FROM"; spores travel downwind (+180°)
  const downwindDeg = normalizeDeg(windDirDeg + 180)
  const humidityFavorable = humidityPct >= 75
  const plumeRangeKm = Math.min(3.2, 1.4 + (windSpeedKmh / 25) * 1.6)
  const coneHalfAngle = windSpeedKmh >= 18 ? 32 : 40

  const evaluatedFarms = farms.map((farm) => {
    if (farm.dx === 0 && farm.dy === 0) {
      return {
        ...farm,
        distanceKm: 0,
        bearingDeg: 0,
        riskTier: symptomActive ? 'source' : 'safe',
        etaLabel: symptomActive ? 'Symptom Origin' : 'No Report',
      }
    }

    const distanceKm = Number(Math.hypot(farm.dx, farm.dy).toFixed(2))
    // Convert cartesian (dx east, dy north) to compass bearing (0° = North, 90° = East)
    const bearingDeg = normalizeDeg((Math.atan2(farm.dx, farm.dy) * 180) / Math.PI)
    const angleOff = angularDiffDeg(bearingDeg, downwindDeg)

    let riskTier = 'safe'
    let etaLabel = 'Low Risk'

    if (symptomActive && humidityFavorable && farm.cropMatch) {
      if (angleOff <= coneHalfAngle && distanceKm <= plumeRangeKm * 0.8) {
        riskTier = 'high'
        etaLabel = '48h Alert'
      } else if (angleOff <= coneHalfAngle + 16 && distanceKm <= plumeRangeKm * 1.15) {
        riskTier = 'medium'
        etaLabel = '72h Watch'
      }
    } else if (symptomActive && !humidityFavorable && angleOff <= coneHalfAngle && distanceKm <= 1.6) {
      riskTier = 'medium'
      etaLabel = 'Low-RH Watch'
    }

    return {
      ...farm,
      distanceKm,
      bearingDeg: Math.round(bearingDeg),
      riskTier,
      etaLabel,
    }
  })

  const highCount = evaluatedFarms.filter((f) => f.riskTier === 'high').length
  const medCount = evaluatedFarms.filter((f) => f.riskTier === 'medium').length

  return {
    downwindDeg,
    humidityFavorable,
    plumeRangeKm: Number(plumeRangeKm.toFixed(2)),
    coneHalfAngle,
    evaluatedFarms,
    highCount,
    medCount,
  }
}

export function computeMandiGuidance({ farm, waterModel, radarModel, langCode }) {
  const totalSprayCost = Math.round(farm.sprayCostPerAcre * farm.areaAcres)
  const protectedValue = Math.round(
    farm.expectedProtectedQuintals * farm.areaAcres * farm.mandiPricePerQuintal
  )
  const roiRatio = Number((protectedValue / Math.max(1, totalSprayCost)).toFixed(1))
  const financiallyViable = roiRatio >= 2.0

  const hasPestAlert = radarModel.highCount > 0 || radarModel.medCount > 0
  const alertWindow = radarModel.highCount > 0 ? '48 hours' : '72 hours'

  const actionEnglish = waterModel.washOffRisk
    ? `Hold fertilizer and irrigation because ${farm.rainfall} mm rain is expected. `
    : waterModel.irrigationMm > 0
    ? `Irrigate ${waterModel.irrigationMm} mm today as root-zone moisture dropped to ${waterModel.moisturePct}%. `
    : `Root-zone moisture is healthy at ${waterModel.moisturePct}%; skip irrigation today to save water. `

  const pestEnglish = hasPestAlert
    ? `Wind-borne fungal spore alert (${farm.symptom}) reaches downwind plots within ${alertWindow} at ${farm.humidityPct}% humidity. `
    : `No active wind-borne fungal plume threat right now. `

  const mandiEnglish = hasPestAlert
    ? `At ${farm.mandiName} (${farm.mandiPricePerQuintal} INR/qtl), preventive spray costs ₹${totalSprayCost} and protects ~₹${protectedValue} of harvest (${roiRatio}x return) — financially viable.`
    : `${farm.mandiName} modal rate is ₹${farm.mandiPricePerQuintal}/qtl. Zero extra spray needed today, saving input cost.`

  const englishFull = `${actionEnglish}${pestEnglish}${mandiEnglish}`

  const localized = {
    en: {
      greeting: `Hello ${farm.farmerName}, this is your KisanTwin voice update.`,
      waterLine: waterModel.washOffRisk
        ? `${farm.rainfall} mm rain is expected today. Skip watering and wait 48 hours before applying fertilizer.`
        : waterModel.irrigationMm > 0
        ? `Soil moisture dropped to ${waterModel.moisturePct}%. Water ${waterModel.irrigationMm} mm today.`
        : `Soil moisture is healthy at ${waterModel.moisturePct}%. No watering needed today.`,
      pestLine: hasPestAlert
        ? `Humid wind may carry ${farm.symptom} to nearby farms within ${alertWindow}.`
        : `No nearby wind-borne disease alert right now.`,
      mandiLine: hasPestAlert
        ? `${farm.mandiName} rate is ₹${farm.mandiPricePerQuintal}/quintal. ₹${totalSprayCost} prevention protects ₹${protectedValue} of crop.`
        : `${farm.mandiName} rate is ₹${farm.mandiPricePerQuintal}/quintal. No extra spray cost needed today.`,
    },
    kn: {
      greeting: `ನಮಸ್ಕಾರ ${farm.farmerName}, ಇದು ಕಿಸಾನ್‌ಟ್ವಿನ್ ಧ್ವನಿ ಸಲಹೆ.`,
      waterLine: waterModel.washOffRisk
        ? `ಇಂದು ${farm.rainfall} ಮಿ.ಮೀ ಮಳೆ ಮುನ್ಸೂಚನೆ ಇದೆ. ರಸಗೊಬ್ಬರ ಮತ್ತು ನೀರಾವರಿ ಮುಂದೂಡಿ, ಗೊಬ್ಬರ ಕೊಚ್ಚಿ ಹೋಗುವುದನ್ನು ತಪ್ಪಿಸಿ.`
        : waterModel.irrigationMm > 0
        ? `ಬೇರು ವಲಯದ ತೇವಾಂಶ ${waterModel.moisturePct}% ಕ್ಕೆ ಇಳಿದಿದೆ. ಇಂದು ${waterModel.irrigationMm} ಮಿ.ಮೀ ನೀರು ಹಾಯಿಸಿ.`
        : `ಬೇರು ವಲಯದ ತೇವಾಂಶ ${waterModel.moisturePct}% ಉತ್ತಮವಾಗಿದೆ. ಇಂದು ನೀರು ಹಾಯಿಸುವ ಅಗತ್ಯವಿಲ್ಲ.`,
      pestLine: hasPestAlert
        ? `ಗಾಳಿಯ ದಿಕ್ಕು ಮತ್ತು ${farm.humidityPct}% ಆರ್ದ್ರತೆಯಿಂದ ${alertWindow} ಒಳಗೆ ಶಿಲೀಂಧ್ರ ರೋಗ (${farm.symptom}) ಹರಡುವ ಸಾಧ್ಯತೆ ಇದೆ.`
        : `ಸದ್ಯಕ್ಕೆ ಹತ್ತಿರದ ತೋಟಗಳಿಂದ ಗಾಳಿ ಮೂಲಕ ಬರುವ ರೋಗದ ಅಪಾಯವಿಲ್ಲ.`,
      mandiLine: hasPestAlert
        ? `${farm.mandiName} ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹${farm.mandiPricePerQuintal} ಇದೆ. ₹${totalSprayCost} ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಿಂಪಡಣೆ ₹${protectedValue} ಬೆಳೆಯನ್ನು ಉಳಿಸುತ್ತದೆ — ಲಾಭದಾಯಕವಾಗಿದೆ.`
        : `${farm.mandiName} ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹${farm.mandiPricePerQuintal} ಇದೆ. ಇಂದು ಅನಾವಶ್ಯಕ ಸಿಂಪಡಣೆ ಬೇಡ.`,
    },
    hi: {
      greeting: `नमस्ते ${farm.farmerName}, यह किसानट्विन की आवाज सलाह है।`,
      waterLine: waterModel.washOffRisk
        ? `आज ${farm.rainfall} मिमी बारिश का अनुमान है। खाद और सिंचाई रोकें ताकि खाद बह न जाए।`
        : waterModel.irrigationMm > 0
        ? `जड़ क्षेत्र की नमी ${waterModel.moisturePct}% पर आ गई है। आज ${waterModel.irrigationMm} मिमी सिंचाई करें।`
        : `जड़ क्षेत्र की नमी ${waterModel.moisturePct}% सही है। आज सिंचाई न करें, पानी बचाएं।`,
      pestLine: hasPestAlert
        ? `हवा की दिशा और ${farm.humidityPct}% नमी के कारण ${alertWindow} में फफूंद रोग (${farm.symptom}) का खतरा है।`
        : `अभी हवा से फैलने वाले फफूंद रोग का कोई सक्रिय खतरा नहीं है।`,
      mandiLine: hasPestAlert
        ? `${farm.mandiName} में भाव ₹${farm.mandiPricePerQuintal}/क्विंटल है। ₹${totalSprayCost} के बचाव छिड़काव से ₹${protectedValue} की फसल बचेगी — यह आर्थिक रूप से लाभदायक है।`
        : `${farm.mandiName} का भाव ₹${farm.mandiPricePerQuintal}/क्विंटल है। आज अनावश्यक छिड़काव से बचें।`,
    },
    mr: {
      greeting: `नमस्कार ${farm.farmerName}, ही किसानट्विन ध्वनी सूचना आहे.`,
      waterLine: waterModel.washOffRisk
        ? `आज ${farm.rainfall} मिमी पावसाचा अंदाज आहे. खत वाहून जाऊ नये म्हणून पाणी आणि खत देणे पुढे ढकला.`
        : waterModel.irrigationMm > 0
        ? `मुळांजवळील ओलावा ${waterModel.moisturePct}% वर आला आहे. आज ${waterModel.irrigationMm} मिमी सिंचन करा.`
        : `मुळांजवळील ओलावा ${waterModel.moisturePct}% योग्य आहे. आज पाणी देण्याची गरज नाही.`,
      pestLine: hasPestAlert
        ? `वाऱ्याची दिशा आणि ${farm.humidityPct}% आर्द्रतेमुळे पुढील ${alertWindow} मध्ये बुरशीजन्य रोगाचा (${farm.symptom}) धोका आहे.`
        : `सध्या वाऱ्याद्वारे पसरणाऱ्या रोगाचा धोका नाही.`,
      mandiLine: hasPestAlert
        ? `${farm.mandiName} बाजारभाव ₹${farm.mandiPricePerQuintal}/क्विंटल आहे. ₹${totalSprayCost} फवारणीतून ₹${protectedValue} पीक वाचते — हा उपाय फायदेशीर आहे.`
        : `${farm.mandiName} दर ₹${farm.mandiPricePerQuintal}/क्विंटल आहे. आज अतिरिक्त फवारणी टाळा.`,
    },
    ta: {
      greeting: `வணக்கம் ${farm.farmerName}, இது கிசான்ட்வின் குரல் வழிகாட்டுதல்.`,
      waterLine: waterModel.washOffRisk
        ? `இன்று ${farm.rainfall} மி.மீ மழை வாய்ப்பு உள்ளது. உரம் கரைந்து போவதைத் தடுக்க பாசனம் மற்றும் உரமிடுவதை ஒத்திவைக்கவும்.`
        : waterModel.irrigationMm > 0
        ? `வேர் மண்டல ஈரப்பதம் ${waterModel.moisturePct}% ஆக குறைந்துள்ளது. இன்று ${waterModel.irrigationMm} மி.மீ நீர் பாய்ச்சவும்.`
        : `வேர் மண்டல ஈரப்பதம் ${waterModel.moisturePct}% சீராக உள்ளது. இன்று பாசனம் தேவையில்லை.`,
      pestLine: hasPestAlert
        ? `காற்றின் திசை மற்றும் ${farm.humidityPct}% ஈரப்பதம் காரணமாக ${alertWindow} மணி நேரத்தில் பூஞ்சை நோய் (${farm.symptom}) பரவும் அபாயம் உள்ளது.`
        : `தற்போது காற்றின் மூலம் பரவும் பூஞ்சை நோய் அபாயம் இல்லை.`,
      mandiLine: hasPestAlert
        ? `${farm.mandiName} விலை குவிண்டாலுக்கு ₹${farm.mandiPricePerQuintal}. ₹${totalSprayCost} தடுப்பு தெளிப்பு ₹${protectedValue} மகசூலைக் காக்கும் — லாபகரமானது.`
        : `${farm.mandiName} விலை ₹${farm.mandiPricePerQuintal}/குவிண்டால். இன்று தேவையற்ற தெளிப்பு வேண்டாம்.`,
    },
  }

  const chosen = localized[langCode] || localized.en
  const vernacularText = `${chosen.greeting} ${chosen.waterLine} ${chosen.pestLine} ${chosen.mandiLine}`

  return {
    totalSprayCost,
    protectedValue,
    roiRatio,
    financiallyViable,
    vernacularText,
    englishFull,
    hasPestAlert,
  }
}
