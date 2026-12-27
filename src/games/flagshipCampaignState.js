import { getFlagshipExperience, evaluateMathsEnglishMission, evaluateVoltaireMission } from './flagshipAcademyGames.js';

export function createFlagshipCampaignState(academyId){
 const game=getFlagshipExperience(academyId);
 return game?{academyId,gameId:game.id,missionIndex:0,completedMissionIds:[],stars:0,attempts:0}:null;
}
export function submitFlagshipMission(state,attempt){
 if(!state||!getFlagshipExperience(state.academyId))return {status:'invalid_state',state};
 const game=getFlagshipExperience(state.academyId),mission=game.missions[state.missionIndex];
 if(!mission)return {status:'campaign_complete',state};
 const result=state.academyId==='maths-anglais'
  ?evaluateMathsEnglishMission({missionId:mission.id,...attempt})
  :evaluateVoltaireMission({missionId:mission.id,...attempt});
 if(result.status!=='evaluated')return {status:'invalid_attempt',state,result};
 const completed=result.correct;
 const already=state.completedMissionIds.includes(mission.id);
 const nextState={
  ...state,
  attempts:state.attempts+1,
  stars:state.stars+(completed&&!already?(result.stars??Math.round(result.score/100*3)):0),
  completedMissionIds:completed&&!already?[...state.completedMissionIds,mission.id]:state.completedMissionIds,
  missionIndex:completed?Math.min(state.missionIndex+1,game.missions.length):state.missionIndex
 };
 return {status:completed?'mission_complete':'retry',state:nextState,result,campaignComplete:nextState.completedMissionIds.length===game.missions.length};
}

export function advanceFlagshipMission(state){
 if(!state||!getFlagshipExperience(state.academyId))return state;
 const game=getFlagshipExperience(state.academyId);
 if(state.missionIndex>=game.missions.length)return state;
 const current=game.missions[state.missionIndex];
 if(!state.completedMissionIds.includes(current.id))return state;
 return {...state,missionIndex:Math.min(state.missionIndex+1,game.missions.length)};
}
