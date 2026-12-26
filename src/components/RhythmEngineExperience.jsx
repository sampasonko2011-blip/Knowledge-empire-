import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { buildRhythmPracticePlan, evaluateRhythmPattern, getRhythmChallenge, listRhythmChallenges } from '../games/rhythmEngine.js';
import { createRhythmProgressionState, hydrateRhythmProgressionState, recordRhythmAttempt, requestRhythmChallenge } from '../games/rhythmProgression.js';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { sendRhythmMagicLink } from '../utils/rhythmAuth.js';

const CONTEXT = Object.freeze({ academyId:'musique', conceptId:'rhythm-pattern-and-subdivision', learningObjective:'Recognize, reconstruct and explain rhythmic patterns, pulse and subdivisions.', activityType:'practice' });
const CHALLENGES = listRhythmChallenges();
const STEP_COUNT = 16;
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://yycjwpojnvskeifhwahf.supabase.co',
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_iOiERkL0bOnqHcTASaoenQ_Z6-hn12N'
);

function useRhythmAudio() {
  const contextRef = useRef(null);
  const [audioReady, setAudioReady] = useState(false);
  useEffect(() => () => { if (contextRef.current) contextRef.current.close().catch(() => {}); }, []);
  const play = async (steps, bpm) => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    const audio = contextRef.current ?? new AudioContextClass();
    contextRef.current = audio;
    if (audio.state === 'suspended') await audio.resume();
    setAudioReady(true);
    const start = audio.currentTime + 0.08;
    const subdivision = 60 / bpm / 4;
    steps.forEach(step => {
      const at = start + step * subdivision;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const beat = step % 4 === 0;
      oscillator.type = 'sine';
      oscillator.frequency.value = step === 0 ? 1046 : beat ? 784 : 587;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(beat ? 0.19 : 0.11, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.075);
      oscillator.connect(gain); gain.connect(audio.destination);
      oscillator.start(at); oscillator.stop(at + 0.08);
    });
    return true;
  };
  return { play, audioReady };
}

export default function RhythmEngineExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = orchestrateAiTutorMission({ context:CONTEXT, learnerState, assessmentMode:'supported', request:'help' });
  const [progression,setProgression] = useState(()=>createRhythmProgressionState());
  const [session,setSession] = useState(null);
  const [email,setEmail] = useState('');
  const [authBusy,setAuthBusy] = useState(false);
  const [backendMessage,setBackendMessage] = useState('Checking secure progress connection…');
  const [selected,setSelected] = useState([]);
  const [result,setResult] = useState(null);
  const [playing,setPlaying] = useState(false);
  const [message,setMessage] = useState('');
  const [assisted,setAssisted] = useState(false);
  const { play,audioReady } = useRhythmAudio();

  const callProgressApi = async (payload) => {
    const { data, error } = await supabase.functions.invoke('rhythm-progress', { body:payload });
    if (error) throw error;
    return data;
  };

  const refreshServerProgress = async () => {
    const snapshot = await callProgressApi({ action:'progress' });
    setProgression(old => hydrateRhythmProgressionState(old, snapshot));
    return snapshot;
  };

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!alive) return;
      if (error) setBackendMessage('Secure session unavailable. Sign in to save progress.');
      setSession(data?.session ?? null);
      if (data?.session) {
        try { await refreshServerProgress(); if (alive) setBackendMessage('Authenticated · progress loaded from server.'); }
        catch (failure) { if (alive) setBackendMessage('Progress could not be loaded: ' + failure.message); }
      } else if (alive) setBackendMessage('Practice mode · sign in to save verified progression.');
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setProgression(createRhythmProgressionState());
        setBackendMessage('Signed out · local practice only.');
        return;
      }
      // Defer network work out of the auth callback to avoid blocking auth events.
      setTimeout(() => refreshServerProgress()
        .then(() => setBackendMessage('Authenticated · progress loaded from server.'))
        .catch(error => setBackendMessage('Progress could not be loaded: ' + error.message)), 0);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const signIn = async event => {
    event.preventDefault();
    if (!email.trim()) return;
    setAuthBusy(true);
    setBackendMessage('Sending secure sign-in link…');
    try {
      const { error } = await sendRhythmMagicLink({
        auth: supabase.auth,
        email,
        location: window.location
      });
      setBackendMessage(error ? 'Sign-in failed: ' + error.message : 'Check your email for the secure sign-in link.');
    } catch (error) {
      setBackendMessage('Sign-in failed: ' + error.message);
    } finally {
      setAuthBusy(false);
    }
    return;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setBackendMessage('Sign-out failed: ' + error.message);
  };

  const challengeIndex = Math.max(0, CHALLENGES.findIndex(item=>item.id===progression.activeChallengeId));
  const challenge = getRhythmChallenge(CHALLENGES[challengeIndex]?.id);
  const attempts = progression.attempts.filter(item=>item.challengeId===challenge.id);
  const practicePlan = buildRhythmPracticePlan({ challengeId:challenge.id, attempts });

  const toggle = step => {
    setSelected(old => old.includes(step)?old.filter(item=>item!==step):[...old,step].sort((a,b)=>a-b));
    setResult(null); setMessage('');
  };

  const playSteps = async steps => {
    setPlaying(true);
    const ok = await play(steps,practicePlan.tempoBpm ?? challenge.bpm);
    if (!ok) setMessage('Audio unavailable in this browser. The visual sequencer remains usable.');
    window.setTimeout(()=>setPlaying(false),(STEP_COUNT*60/(practicePlan.tempoBpm ?? challenge.bpm)/4+0.2)*1000);
  };

  const submit = async () => {
    if (result !== null) return;
    const evaluated = evaluateRhythmPattern({challengeId:challenge.id,selectedSteps:selected});
    setResult(evaluated);
    if (evaluated.status !== 'evaluated') return;
    setProgression(old => recordRhythmAttempt(old, { challengeId:challenge.id, selectedSteps:[...selected], assisted }));
    if (!session) {
      setMessage('Practice result only. Sign in to save a server-validated attempt and unlock levels.');
      setAssisted(false);
      return;
    }
    try {
      const idempotencyKey = crypto.randomUUID();
      const data = await callProgressApi({
        action:'attempt',
        idempotency_key:idempotencyKey,
        challenge_id:challenge.id,
        selected_steps:selected
      });
      await refreshServerProgress();
      setBackendMessage('Attempt recorded by server · ' + (data?.status ?? 'confirmed') + '.');
      setMessage(data?.status === 'duplicate'
        ? 'This submission was already recorded. No duplicate credit was granted.'
        : data?.status === 'locked'
          ? 'The server rejected this locked challenge.'
          : data?.assisted
            ? 'Assisted practice recorded. It does not count toward unlocking.'
            : data?.exact
              ? 'Exact attempt recorded by the server; this does not prove human independence.'
              : 'Attempt validated and saved. An exact result is needed for progression.');
    } catch (failure) {
      setBackendMessage('Server validation failed: ' + failure.message);
      setMessage('Not saved to verified progression. You can keep practising, but this result does not unlock a level.');
    }
    setAssisted(false);
  };

  const next = () => {
    const access = requestRhythmChallenge(progression, practicePlan.challengeId);
    if (access.status === 'locked') { setMessage('Challenge locked by server progression. Complete two exact independent attempts first.'); return; }
    if (access.status === 'complete') { setMessage('All rhythm challenges completed independently.'); return; }
    if (access.status === 'unlocked' || access.status === 'allowed') setProgression(access.state);
    setSelected([]); setResult(null); setMessage(''); setAssisted(false);
  };

  const revealHint = async () => {
    if (!session) {
      setMessage('Sign in before requesting guided support so the server can mark this attempt as assisted.');
      return;
    }
    try {
      await callProgressApi({ action:'assistance', challenge_id:challenge.id });
    } catch (error) {
      setMessage('Could not register assisted support: ' + error.message);
      return;
    }
    setAssisted(true);
    setMessage('Guided support enabled and marked by the server: this attempt cannot unlock the next level.');
  };

  if (mission.status!=='ready'||mission.mission?.gameId!=='musique-rhythm-engine') return <section className="rhythm-engine" role="status"><h2>Rhythm Engine unavailable</h2><p>No compatible music mission was found.</p><button type="button" onClick={onClose}>Close</button></section>;

  return <section className="rhythm-engine" aria-labelledby="rhythm-engine-title">
    <header className="rhythm-heading"><div><span className="eyebrow">MUSIC · RHYTHM & EAR TRAINING</span><h2 id="rhythm-engine-title">Rhythm Engine</h2><p>Listen. Count. Rebuild the pattern. Feel the groove.</p></div><button className="close-experience" type="button" onClick={onClose}>Close</button></header>
    <form className="rhythm-auth" onSubmit={signIn}>
      {session
        ? <div><b>Signed in</b> · {session.user.email} <button type="button" onClick={signOut}>Sign out</button></div>
        : <div><label htmlFor="rhythm-email">Email for secure progress sync</label><input id="rhythm-email" type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@example.com" required/><button type="submit" disabled={authBusy}>{authBusy?'Sending…':'Send sign-in link'}</button></div>}
      <small role="status">{backendMessage}</small>
    </form>
    <div className="rhythm-brief"><b>MISSION · RHYTHM LAB</b><p>{challenge.description}</p><small>4/4 · 16 subdivisions · {practicePlan.tempoBpm ?? challenge.bpm} BPM · practice only, mastery not assessed.</small></div>
    <div className="rhythm-levels" aria-label="Rhythm challenges">{CHALLENGES.map((item,index)=>{const access=requestRhythmChallenge(progression,item.id);const locked=access.status==='locked';return <button key={item.id} type="button" aria-pressed={challengeIndex===index} aria-disabled={locked} disabled={locked} onClick={()=>{const nextState=requestRhythmChallenge(progression,item.id);if(nextState.status==='locked'){setMessage('Challenge locked: two exact server-recorded attempts without a registered assistance marker are required.');return;}setProgression(nextState.state);setSelected([]);setResult(null);setMessage('');setAssisted(false);}}>{locked?'🔒 ':''}0{index+1} · {item.title}</button>;})}</div>
    <div className="rhythm-controls"><button type="button" disabled={playing} onClick={()=>playSteps(challenge.pattern)}>▶ Listen to reference</button><button type="button" disabled={playing||selected.length===0} onClick={()=>playSteps(selected)}>▶ Listen to my pattern</button><span>{selected.length} / {challenge.pattern.length} attacks selected</span></div>
    <div className="rhythm-adaptive" aria-live="polite"><b>Adaptive coach:</b> {practicePlan.supportMode==='guided_counting'?'Guided counting':practicePlan.supportMode==='faded'?'Reduced prompts':'Visual counting'} · practice tempo {practicePlan.tempoBpm ?? challenge.bpm} BPM. {practicePlan.reason==='recent_error_evidence'?'Recent errors will be revisited at a slower tempo.':practicePlan.reason==='two_independent_successes'?'Two exact local practice attempts: awaiting server validation.':'Build independent evidence to unlock progression.'}</div>
    {practicePlan.supportMode!=='faded'&&<button type="button" onClick={revealHint} disabled={assisted||result!==null}>{practicePlan.supportMode==='guided_counting'?'Replay guided counting hint (assisted)':'Show counting hint (assisted)'}</button>}
    <p className="rhythm-count" aria-live="polite">Count: 1 e &amp; a · 2 e &amp; a · 3 e &amp; a · 4 e &amp; a</p>
    <div className="rhythm-grid" role="group" aria-label="Sixteen-step rhythm sequencer">{Array.from({length:STEP_COUNT},(_,step)=><button key={step} type="button" aria-pressed={selected.includes(step)} aria-label={'Step '+(step+1)+(step%4===0?' · main beat':'')} className={'rhythm-step '+(step%4===0?'rhythm-beat ':'')+(practicePlan.focusSteps.includes(step)?'is-focus ':'')+(selected.includes(step)?'is-active':'')} onClick={()=>toggle(step)}><small>{step+1}</small><span>{selected.includes(step)?'●':'·'}</span></button>)}</div>
    <div className="rhythm-legend"><span>● Selected attack</span><span>Outlined step = main beat</span><span>Empty step = rest</span></div>
    <div className="rhythm-actions"><button type="button" className="rhythm-primary" disabled={selected.length===0||result!==null} onClick={submit}>Check my rhythm</button><button type="button" onClick={()=>{setSelected([]);setResult(null);setMessage('');}}>Reset pattern</button></div>
    {message&&<p role="status" className="rhythm-message">{message}</p>}
    {result&&<div className="rhythm-result" aria-live="polite"><div className="rhythm-score"><div><small>Pattern similarity</small><h3>{result.score}/100</h3></div><span>{result.hits}/{result.expectedCount} expected attacks matched</span></div>
      {result.feedback.map((item,index)=><p key={index}><b>{item.type==='exact_pattern'?'Exact reconstruction':item.type==='missed_attacks'?'Missing attacks':'Extra attacks'}:</b> {item.message} {item.steps.length?'Steps: '+item.steps.map(step=>step+1).join(', ')+'.':''}</p>)}
      <p className="rhythm-hint"><b>Music concept:</b> {challenge.hint}</p><small>Practice feedback only · no independent assessment or mastery awarded.</small>
      <p className="rhythm-adaptive">Next step: {practicePlan.repeatCurrent?'repeat this challenge with targeted support.':'request the next level after server validation.'}</p>
      <button type="button" className="rhythm-primary" onClick={next}>Continue adaptive plan →</button>
    </div>}
    <footer className="rhythm-footer"><span>{audioReady?'AUDIO READY':'Audio starts after your first tap'}</span><span>Rhythm perception · pulse · subdivision</span></footer>
  </section>;
}
