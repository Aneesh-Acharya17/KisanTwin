import { useEffect, useRef, useState } from 'react'
import { FARM_PRESETS } from '../data/kisantwinData'
import { CLUSTER_FARM_L10N, FARM_PRESET_L10N } from '../data/localizedContent'
import { SITE_LANGUAGES } from '../data/translations'

const WAVE_BARS = [10, 18, 13, 24, 15, 21, 9, 25, 17, 12, 22, 16, 24, 11, 19, 14, 23, 12, 18, 10]

export default function InteractiveTwinLab({
  t,
  ui,
  siteLang,
  setSiteLang,
  activeTab,
  setActiveTab,
  farm,
  setFarm,
  onSelectPreset,
  channel,
  setChannel,
  symptomActive,
  setSymptomActive,
  fpoHeatmap,
  setFpoHeatmap,
  waterModel,
  radarModel,
  mandiModel,
}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [speechNotice, setSpeechNotice] = useState('')
  const [weatherMode, setWeatherMode] = useState('normal')
  const [windMode, setWindMode] = useState('spread')
  const [gpsPinned, setGpsPinned] = useState(true)
  const timerRef = useRef(null)

  const presetLabels = FARM_PRESET_L10N[siteLang] || FARM_PRESET_L10N.en
  const clusterLabels = CLUSTER_FARM_L10N[siteLang] || CLUSTER_FARM_L10N.en

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  function stopPlayback() {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsPlaying(false)
  }

  function handleWeatherPreset(mode) {
    setWeatherMode(mode)
    if (mode === 'normal') {
      const base = FARM_PRESETS.find((p) => p.id === farm.id) || FARM_PRESETS[0]
      setFarm((prev) => ({
        ...prev,
        rainfall: base.rainfall,
        tempC: base.tempC,
        et0: base.et0,
        prevMoisturePct: base.prevMoisturePct,
      }))
    } else if (mode === 'sunny') {
      setFarm((prev) => ({
        ...prev,
        rainfall: 0,
        tempC: 38,
        et0: 7.2,
        prevMoisturePct: 34,
      }))
    } else if (mode === 'rain') {
      setFarm((prev) => ({
        ...prev,
        rainfall: 34,
        tempC: 27,
        et0: 3.6,
        prevMoisturePct: 64,
      }))
    }
  }

  function handleWindPreset(mode) {
    setWindMode(mode)
    if (mode === 'spread') {
      setFarm((prev) => ({
        ...prev,
        windDirDeg: 240,
        windSpeedKmh: 20,
        humidityPct: 84,
      }))
    } else {
      setFarm((prev) => ({
        ...prev,
        windDirDeg: 240,
        windSpeedKmh: 7,
        humidityPct: 54,
      }))
    }
  }

  function handlePinGps() {
    setGpsPinned(true)
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFarm((prev) => ({
            ...prev,
            lat: Number(pos.coords.latitude.toFixed(4)),
            lon: Number(pos.coords.longitude.toFixed(4)),
          }))
        },
        () => {
          // Keep selected village GPS if location permission is unavailable
        },
        { timeout: 3000 }
      )
    }
  }

  function handleTogglePlay() {
    if (isPlaying) {
      stopPlayback()
      return
    }

    setSpeechNotice('')
    setIsPlaying(true)

    const langObj = SITE_LANGUAGES.find((l) => l.code === siteLang) || SITE_LANGUAGES[0]

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
        const voices = window.speechSynthesis.getVoices()
        const matchingVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(langObj.code)
        )
        const utterance = new SpeechSynthesisUtterance(
          matchingVoice ? mandiModel.vernacularText : mandiModel.englishFull
        )
        if (matchingVoice) {
          utterance.voice = matchingVoice
          utterance.lang = matchingVoice.lang
        } else {
          utterance.lang = 'en-IN'
          setSpeechNotice(ui.speechFallbackNotice)
        }
        utterance.rate = 0.95
        utterance.onend = () => setIsPlaying(false)
        utterance.onerror = () => setIsPlaying(false)
        window.speechSynthesis.speak(utterance)
        return
      } catch {
        // Fallback below
      }
    }

    timerRef.current = setTimeout(() => {
      setIsPlaying(false)
    }, 5000)
  }

  // SVG Radar geometry helpers (center 170,170; scale 44px per km)
  const cx = 170
  const cy = 170
  const scale = 44
  const downwindRad = ((radarModel.downwindDeg - 90) * Math.PI) / 180
  const halfAngleRad = (radarModel.coneHalfAngle * Math.PI) / 180
  const plumePx = radarModel.plumeRangeKm * scale

  const coneX1 = cx + plumePx * Math.cos(downwindRad - halfAngleRad)
  const coneY1 = cy + plumePx * Math.sin(downwindRad - halfAngleRad)
  const coneX2 = cx + plumePx * Math.cos(downwindRad + halfAngleRad)
  const coneY2 = cy + plumePx * Math.sin(downwindRad + halfAngleRad)
  const plumePath = `M ${cx} ${cy} L ${coneX1.toFixed(1)} ${coneY1.toFixed(1)} A ${plumePx} ${plumePx} 0 0 1 ${coneX2.toFixed(1)} ${coneY2.toFixed(1)} Z`

  const arrowEndX = cx + 115 * Math.cos(downwindRad)
  const arrowEndY = cy + 115 * Math.sin(downwindRad)

  const copy = t.lab

  return (
    <section className="section" id="simulator">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h2>{copy.title}</h2>
          <p>{copy.subtitle}</p>
        </div>

        <div className="workbench">
          <div className="workbench-header">
            <div>
              <div style={{ fontSize: '0.75rem', color: '#86efac', fontWeight: 700, textTransform: 'uppercase' }}>
                {copy.activeLabel}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                {farm.name} • {farm.crop}
              </div>
            </div>

            <div className="workbench-tabs" role="tablist" aria-label="Methodology Steps">
              {copy.tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`wb-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    stopPlayback()
                    setActiveTab(tab.id)
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="workbench-body">
            {/* STEP 1: SIMPLE VILLAGE + CROP + LANGUAGE PICKER */}
            {activeTab === 'onboarding' && (
              <div className="wb-split">
                <div className="control-panel">
                  <div className="field-group">
                    <span className="field-label">{copy.step1.pickVillage}</span>
                    <div className="tap-grid">
                      {FARM_PRESETS.map((p) => {
                        const localizedP = presetLabels[p.id] || p
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`tap-card ${farm.id === p.id ? 'active' : ''}`}
                            onClick={() => {
                              onSelectPreset(p.id)
                              setWeatherMode('normal')
                            }}
                          >
                            <div>
                              <strong>{localizedP.name}</strong>
                              <small>{localizedP.region} • {localizedP.crop}</small>
                            </div>
                            <span>{farm.id === p.id ? '✓' : '→'}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                    onClick={handlePinGps}
                  >
                    📍 {gpsPinned ? copy.step1.gpsPinned : copy.step1.gpsBtn}
                  </button>

                  <div className="field-group">
                    <span className="field-label">{copy.step1.pickLang}</span>
                    <div className="chip-group">
                      {SITE_LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          className={`chip ${siteLang === l.code ? 'active' : ''}`}
                          onClick={() => setSiteLang(l.code)}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="output-panel">
                  <div className="status-banner ok">
                    <h4>{copy.step1.summaryTitle}</h4>
                    <p style={{ fontSize: '0.94rem' }}>{copy.step1.summaryText}</p>
                  </div>

                  <div className="metric-row">
                    <div className="metric-box">
                      <small>{copy.step1.hardwareLabel}</small>
                      <strong className="tabular" style={{ color: 'var(--accent-emerald)' }}>₹0</strong>
                    </div>
                    <div className="metric-box">
                      <small>{t.hero.tileCrop}</small>
                      <strong>{farm.crop}</strong>
                    </div>
                    <div className="metric-box">
                      <small>{copy.step1.channelLabel}</small>
                      <strong>{channel === 'whatsapp' ? ui.waShort : ui.phoneShort}</strong>
                    </div>
                  </div>

                  <div className="card" style={{ background: 'var(--bg-page)' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      📍 <strong>{farm.region}</strong> ({farm.lat.toFixed(2)}°N, {farm.lon.toFixed(2)}°E) •{' '}
                      {farm.farmerName} ({farm.areaAcres} {ui.acresUnit})
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveTab('water')}
                    >
                      {copy.step1.nextBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: SIMPLE WATER & RAIN CHECK */}
            {activeTab === 'water' && (
              <div className="wb-split">
                <div className="control-panel">
                  <div className="field-group">
                    <span className="field-label">{copy.step2.weatherPrompt}</span>
                    <div className="tap-grid">
                      {copy.step2.presets.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          className={`tap-card ${weatherMode === preset.id ? 'active' : ''}`}
                          onClick={() => handleWeatherPreset(preset.id)}
                        >
                          <div>
                            <strong>{preset.label}</strong>
                            <small>{preset.desc}</small>
                          </div>
                          <span>{weatherMode === preset.id ? '✓' : '→'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="output-panel">
                  <div
                    className={`status-banner ${
                      waterModel.status === 'danger'
                        ? 'danger'
                        : waterModel.status === 'warn'
                        ? 'warn'
                        : 'ok'
                    }`}
                  >
                    <h4>{waterModel.headline}</h4>
                    <p style={{ fontSize: '0.94rem' }}>{waterModel.advice}</p>
                  </div>

                  <div className="metric-row">
                    <div className="metric-box">
                      <small>{copy.step2.moistureLabel}</small>
                      <strong className="tabular">{waterModel.moisturePct}%</strong>
                    </div>
                    <div className="metric-box">
                      <small>{copy.step2.rainLabel}</small>
                      <strong className="tabular">{farm.rainfall} mm</strong>
                    </div>
                    <div className="metric-box">
                      <small>{copy.step2.adviceLabel}</small>
                      <strong>
                        {waterModel.washOffRisk
                          ? ui.holdLabel
                          : waterModel.irrigationMm > 0
                          ? `${waterModel.irrigationMm} mm`
                          : ui.okLabel}
                      </strong>
                    </div>
                  </div>

                  <div className="card" style={{ background: 'var(--bg-page)', padding: '1.15rem' }}>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{copy.step2.chartTitle}</strong>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        gap: '0.5rem',
                        alignItems: 'end',
                        height: '125px',
                        paddingTop: '1rem',
                      }}
                    >
                      {waterModel.forecast7d.map((d) => {
                        const barColor =
                          d.moisture < 38
                            ? '#dc2626'
                            : d.moisture > 78
                            ? '#d97706'
                            : '#15803d'
                        return (
                          <div
                            key={d.day}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '0.3rem',
                              height: '100%',
                              justifyContent: 'flex-end',
                            }}
                          >
                            <span className="tabular" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                              {d.moisture}%
                            </span>
                            <div
                              style={{
                                width: '100%',
                                maxWidth: '34px',
                                height: `${Math.max(14, d.moisture * 0.8)}px`,
                                background: barColor,
                                borderRadius: '6px 6px 2px 2px',
                                transition: 'height 0.25s ease',
                              }}
                            />
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                              {d.day}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveTab('radar')}
                    >
                      {copy.step2.nextBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: SIMPLE COMMUNITY PEST RADAR */}
            {activeTab === 'radar' && (
              <div className="wb-split">
                <div className="control-panel">
                  <div className="field-group">
                    <span className="field-label">{copy.step3.reportTitle}</span>
                    <button
                      type="button"
                      className={`tap-card ${symptomActive ? 'active' : ''}`}
                      onClick={() => setSymptomActive((v) => !v)}
                    >
                      <div>
                        <strong>{symptomActive ? copy.step3.reportOn : copy.step3.reportOff}</strong>
                        <small>{farm.symptom}</small>
                      </div>
                      <span>{symptomActive ? '✓' : '○'}</span>
                    </button>
                  </div>

                  <div className="field-group">
                    <span className="field-label">{copy.step3.windTitle}</span>
                    <div className="tap-grid">
                      {copy.step3.windPresets.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          className={`tap-card ${windMode === w.id ? 'active' : ''}`}
                          onClick={() => handleWindPreset(w.id)}
                        >
                          <div>
                            <strong>{w.label}</strong>
                            <small>{w.desc}</small>
                          </div>
                          <span>{windMode === w.id ? '✓' : '→'}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>{copy.step3.fpoToggle}</span>
                    <button
                      type="button"
                      className={`chip ${fpoHeatmap ? 'active' : ''}`}
                      onClick={() => setFpoHeatmap((v) => !v)}
                    >
                      {fpoHeatmap ? ui.onLabel : ui.offLabel}
                    </button>
                  </div>
                </div>

                <div className="output-panel">
                  <div className="radar-box">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                        fontSize: '0.84rem',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <strong>{copy.step3.radarTitle}</strong>
                      <span style={{ color: '#86efac' }}>
                        {radarModel.highCount} {copy.step3.highRisk} • {radarModel.medCount} {copy.step3.watchRisk}
                      </span>
                    </div>

                    <div className="radar-grid">
                      <svg
                        viewBox="0 0 340 340"
                        width="100%"
                        style={{ maxWidth: '320px', display: 'block', marginInline: 'auto' }}
                        role="img"
                        aria-label={copy.step3.radarTitle}
                      >
                        <defs>
                          <radialGradient id="plumeGrad" cx="50%" cy="50%" r="60%">
                            <stop
                              offset="0%"
                              stopColor={radarModel.humidityFavorable ? '#ef4444' : '#f59e0b'}
                              stopOpacity="0.55"
                            />
                            <stop
                              offset="100%"
                              stopColor={radarModel.humidityFavorable ? '#ef4444' : '#f59e0b'}
                              stopOpacity="0.06"
                            />
                          </radialGradient>
                          <radialGradient id="fpoHeat" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                          </radialGradient>
                        </defs>

                        {[1, 2, 3].map((km) => (
                          <g key={km}>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={km * scale}
                              fill="none"
                              stroke="rgba(134, 239, 172, 0.2)"
                              strokeDasharray="4 4"
                            />
                            <text
                              x={cx - 34}
                              y={cy - km * scale + 12}
                              fill="rgba(226, 245, 236, 0.55)"
                              fontSize="9"
                            >
                              {km} {ui.kmUnit}
                            </text>
                          </g>
                        ))}

                        <line x1={cx} y1="16" x2={cx} y2="324" stroke="rgba(255,255,255,0.1)" />
                        <line x1="16" y1={cy} x2="324" y2={cy} stroke="rgba(255,255,255,0.1)" />

                        {fpoHeatmap && symptomActive && (
                          <circle
                            cx={cx + 40 * Math.cos(downwindRad)}
                            cy={cy + 40 * Math.sin(downwindRad)}
                            r="105"
                            fill="url(#fpoHeat)"
                          />
                        )}

                        {symptomActive && (
                          <path
                            d={plumePath}
                            fill="url(#plumeGrad)"
                            stroke={radarModel.humidityFavorable ? 'rgba(248, 113, 113, 0.7)' : 'rgba(251, 191, 36, 0.6)'}
                            strokeWidth="1.5"
                          />
                        )}

                        <line
                          x1={cx}
                          y1={cy}
                          x2={arrowEndX}
                          y2={arrowEndY}
                          stroke="#38bdf8"
                          strokeWidth="2"
                          strokeDasharray="5 3"
                        />

                        {radarModel.evaluatedFarms.map((f) => {
                          const fx = cx + f.dx * scale
                          const fy = cy - f.dy * scale
                          const fill =
                            f.riskTier === 'source'
                              ? '#ffffff'
                              : f.riskTier === 'high'
                              ? '#ef4444'
                              : f.riskTier === 'medium'
                              ? '#f59e0b'
                              : '#22c55e'
                          return (
                            <g key={f.id}>
                              <circle
                                cx={fx}
                                cy={fy}
                                r={f.riskTier === 'source' ? 7 : 5.5}
                                fill={fill}
                                stroke="#071e17"
                                strokeWidth="1.5"
                              />
                              <text
                                x={fx + 9}
                                y={fy + (f.labelDy ?? 3)}
                                fill="#e2f5ec"
                                fontSize="9.5"
                                fontWeight={f.riskTier === 'high' ? '700' : '500'}
                              >
                                {f.id}
                              </text>
                            </g>
                          )
                        })}
                      </svg>

                      <div className="alert-list">
                        {radarModel.evaluatedFarms
                          .filter((f) => f.riskTier !== 'source')
                          .map((f) => (
                            <div
                              key={f.id}
                              className="alert-row"
                              style={{
                                background: 'rgba(255,255,255,0.06)',
                                borderColor: 'rgba(255,255,255,0.1)',
                                color: '#f8fafc',
                              }}
                            >
                              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                                {f.id} • {clusterLabels[f.id] || f.name}
                              </div>
                              <span
                                className={`badge ${
                                  f.riskTier === 'high'
                                    ? 'badge-high'
                                    : f.riskTier === 'medium'
                                    ? 'badge-med'
                                    : 'badge-safe'
                                }`}
                              >
                                {f.riskTier === 'high'
                                  ? copy.step3.highRisk
                                  : f.riskTier === 'medium'
                                  ? copy.step3.watchRisk
                                  : copy.step3.safeRisk}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveTab('voice')}
                    >
                      {copy.step3.nextBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: SIMPLE VOICE & MANDI CHECK */}
            {activeTab === 'voice' && (
              <div className="wb-split">
                <div className="control-panel">
                  <div className="field-group">
                    <span className="field-label">{copy.step1.pickLang}</span>
                    <div className="chip-group">
                      {SITE_LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          className={`chip ${siteLang === l.code ? 'active' : ''}`}
                          onClick={() => {
                            stopPlayback()
                            setSiteLang(l.code)
                          }}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field-group">
                    <span className="field-label">{copy.step4.channelTitle}</span>
                    <div className="chip-group">
                      <button
                        type="button"
                        className={`chip ${channel === 'whatsapp' ? 'active' : ''}`}
                        onClick={() => setChannel('whatsapp')}
                      >
                        💬 {copy.step4.waBtn}
                      </button>
                      <button
                        type="button"
                        className={`chip ${channel === 'ivr' ? 'active' : ''}`}
                        onClick={() => setChannel('ivr')}
                      >
                        📞 {copy.step4.callBtn}
                      </button>
                    </div>
                  </div>

                  <div className="metric-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    <div className="metric-box">
                      <small>{copy.step4.mandiRate} ({farm.mandiName})</small>
                      <strong className="tabular">₹{farm.mandiPricePerQuintal}{ui.qtlUnit}</strong>
                    </div>
                    <div className="metric-box">
                      <small>{copy.step4.sprayCost} → {copy.step4.protectedCrop}</small>
                      <strong className="tabular" style={{ color: 'var(--accent-emerald)' }}>
                        ₹{mandiModel.totalSprayCost} → ₹{mandiModel.protectedValue}
                      </strong>
                    </div>
                  </div>

                  <div className="status-banner ok">
                    <h4>{copy.step4.mandiTitle}</h4>
                    <p style={{ fontSize: '0.92rem' }}>
                      {mandiModel.hasPestAlert ? copy.step4.viableYes : copy.step4.viableNo}
                    </p>
                  </div>
                </div>

                <div className="output-panel">
                  <div className="phone-sim">
                    <div className={`phone-sim-header ${channel === 'ivr' ? 'ivr' : ''}`}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                          {channel === 'whatsapp' ? copy.step4.waBtn : copy.step4.callBtn}
                        </div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                          {farm.farmerName} • {SITE_LANGUAGES.find((l) => l.code === siteLang)?.label}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-accent"
                        style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem' }}
                        onClick={handleTogglePlay}
                      >
                        {isPlaying ? `■ ${copy.step4.stopBtn}` : `▶ ${copy.step4.playBtn}`}
                      </button>
                    </div>

                    <div className="phone-sim-body">
                      <div className="wa-bubble">
                        <div className="wa-audio-bar">
                          <button
                            type="button"
                            className="play-btn"
                            onClick={handleTogglePlay}
                            aria-label={isPlaying ? copy.step4.stopBtn : copy.step4.playBtn}
                          >
                            {isPlaying ? '■' : '▶'}
                          </button>
                          <div className={`waveform ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
                            {WAVE_BARS.map((h, idx) => (
                              <span
                                key={idx}
                                style={{
                                  height: `${h}px`,
                                  animationDelay: `${(idx % 5) * 0.12}s`,
                                }}
                              />
                            ))}
                          </div>
                          <span className="tabular" style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            {isPlaying ? ui.speakingLabel : '0:24'}
                          </span>
                        </div>

                        <p style={{ fontSize: '1rem', lineHeight: 1.7, color: '#f8fafc', marginBottom: '0.75rem' }}>
                          {mandiModel.vernacularText}
                        </p>

                        {siteLang !== 'en' && (
                          <div
                            style={{
                              borderTop: '1px solid rgba(255,255,255,0.1)',
                              paddingTop: '0.65rem',
                              fontSize: '0.82rem',
                              color: '#cbd5e1',
                            }}
                          >
                            <strong style={{ color: '#86efac' }}>{copy.step4.englishLabel} </strong>
                            {mandiModel.englishFull}
                          </div>
                        )}

                        {speechNotice && (
                          <div style={{ marginTop: '0.55rem', fontSize: '0.76rem', color: '#fde68a' }}>
                            {speechNotice}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
