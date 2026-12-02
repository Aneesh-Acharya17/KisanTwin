import { useMemo, useState } from 'react'
import ArchitectureAndDiff from './components/ArchitectureAndDiff'
import ConclusionFooter from './components/ConclusionFooter'
import Hero from './components/Hero'
import InteractiveTwinLab from './components/InteractiveTwinLab'
import MethodologyStepper from './components/MethodologyStepper'
import Navbar from './components/Navbar'
import ProblemSection from './components/ProblemSection'
import StakeholdersAndImpact from './components/StakeholdersAndImpact'
import { CLUSTER_FARMS, FARM_PRESETS } from './data/kisantwinData'
import { EXTRA_UI_L10N, FARM_PRESET_L10N } from './data/localizedContent'
import { TRANSLATIONS } from './data/translations'
import {
  computeMandiGuidance,
  computePestRadar,
  computeWaterBalance,
} from './utils/farmSimulation'

export default function App() {
  const [siteLang, setSiteLang] = useState('en')
  const [activeTab, setActiveTab] = useState('onboarding')
  const [farm, setFarm] = useState(() => ({ ...FARM_PRESETS[0] }))
  const [channel, setChannel] = useState('whatsapp')
  const [symptomActive, setSymptomActive] = useState(true)
  const [fpoHeatmap, setFpoHeatmap] = useState(false)

  const t = TRANSLATIONS[siteLang] || TRANSLATIONS.en
  const ui = EXTRA_UI_L10N[siteLang] || EXTRA_UI_L10N.en

  const localizedFarm = useMemo(() => {
    const l10n = (FARM_PRESET_L10N[siteLang] || FARM_PRESET_L10N.en)[farm.id]
    return l10n ? { ...farm, ...l10n } : farm
  }, [farm, siteLang])

  function handleSelectPreset(presetId) {
    const found = FARM_PRESETS.find((p) => p.id === presetId)
    if (!found) return
    setFarm({ ...found })
  }

  const waterModel = useMemo(
    () =>
      computeWaterBalance({
        ndvi: farm.ndvi,
        et0: farm.et0,
        rainfall: farm.rainfall,
        tempC: farm.tempC,
        prevMoisturePct: farm.prevMoisturePct,
        langCode: siteLang,
      }),
    [farm.ndvi, farm.et0, farm.rainfall, farm.tempC, farm.prevMoisturePct, siteLang]
  )

  const radarModel = useMemo(
    () =>
      computePestRadar({
        windDirDeg: farm.windDirDeg,
        windSpeedKmh: farm.windSpeedKmh,
        humidityPct: farm.humidityPct,
        symptomActive,
        farms: CLUSTER_FARMS,
      }),
    [farm.windDirDeg, farm.windSpeedKmh, farm.humidityPct, symptomActive]
  )

  const mandiModel = useMemo(
    () =>
      computeMandiGuidance({
        farm: localizedFarm,
        waterModel,
        radarModel,
        langCode: siteLang,
      }),
    [localizedFarm, waterModel, radarModel, siteLang]
  )

  return (
    <div className="app-shell">
      <Navbar t={t} ui={ui} siteLang={siteLang} setSiteLang={setSiteLang} />
      <main>
        <Hero
          t={t}
          ui={ui}
          activeFarm={localizedFarm}
          waterModel={waterModel}
          radarModel={radarModel}
          mandiModel={mandiModel}
        />
        <ProblemSection t={t} />
        <MethodologyStepper t={t} activeStepTab={activeTab} onSelectStep={setActiveTab} />
        <InteractiveTwinLab
          t={t}
          ui={ui}
          siteLang={siteLang}
          setSiteLang={setSiteLang}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          farm={localizedFarm}
          setFarm={setFarm}
          onSelectPreset={handleSelectPreset}
          channel={channel}
          setChannel={setChannel}
          symptomActive={symptomActive}
          setSymptomActive={setSymptomActive}
          fpoHeatmap={fpoHeatmap}
          setFpoHeatmap={setFpoHeatmap}
          waterModel={waterModel}
          radarModel={radarModel}
          mandiModel={mandiModel}
        />
        <ArchitectureAndDiff t={t} siteLang={siteLang} />
        <StakeholdersAndImpact t={t} siteLang={siteLang} />
      </main>
      <ConclusionFooter t={t} siteLang={siteLang} />
    </div>
  )
}
