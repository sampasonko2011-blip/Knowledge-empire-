import { getFlagshipExperience, evaluateMathsEnglishMission, evaluateVoltaireMission } from './flagshipAcademyGames.js';


function isValidCampaignState(state, game) {
 if(!state||typeof state!=='object'||Array.isArray(state)||!game)return false;
 if(state.academyId!==game.academyId&&state.gameId!==game.id)return false;
 if(state.gameId!==game.id)return false;
 if(!Number.isSafeInteger(state.missionIndex)||state.missionIndex<0||state.missionIndex>game.missions.length)return false;
 if(!Number.isSafeInteger(state.attempts)||state.attempts<0)return false;
 if(!Array.isArray(state.completedMissionIds))return false;
 const expected=game.missions.slice(0,state.missionIndex+1).map(mission=>mission.id);
 const count=state.completedMissionIds.length;
 const validPrefix=count===state.missionIndex||count===state.missionIndex+1;
 return validPrefix
  &&state.completedMissionIds.every((id,index)=>id===expected[index])
  &&Number.isSafeInteger(state.stars)&&state.stars>=0&&state.stars<=count*3
  &&state.attempts>=count;
}

export function createFlagshipCampaignState(academyId){
 const game=getFlagshipExperience(academyId);
 return game?{academyId,gameId:game.id,missionIndex:0,completedMissionIds:[],stars:0,attempts:0}:null;
}
export function submitFlagshipMission(state,attempt){
 const game=state&&getFlagshipExperience(state.academyId);
 if(!isValidCampaignState(state,game))return {status:'invalid_state',state};
 const mission=game.missions[state.missionIndex];
 if(!mission)return {status:'campaign_complete',state};
 const result=state.academyId==='maths-anglais'
  ?evaluateMathsEnglishMission({...(attempt??{}),missionId:mission.id})
  :evaluateVoltaireMission({missionId:mission.id,edits:attempt?.edits??attempt});
 if(result.status!=='evaluated')return {status:'invalid_attempt',state,result};
 const completed=result.correct;
 const already=state.completedMissionIds.includes(mission.id);
 const nextState={
  ...state,
  attempts:state.attempts+1,
  stars:state.stars+(completed&&!already?(result.stars??Math.round(result.score/100*3)):0),
  completedMissionIds:completed&&!already?[...state.completedMissionIds,mission.id]:state.completedMissionIds,
  missionIndex:state.missionIndex
 };
 return {status:completed?'mission_complete':'retry',state:nextState,result,campaignComplete:nextState.completedMissionIds.length===game.missions.length};
}

export function advanceFlagshipMission(state){
 const game=state&&getFlagshipExperience(state.academyId);
 if(!isValidCampaignState(state,game))return state;
 if(state.missionIndex>=game.missions.length)return state;
 const current=game.missions[state.missionIndex];
 if(!state.completedMissionIds.includes(current.id))return state;
 return {...state,missionIndex:Math.min(state.missionIndex+1,game.missions.length)};
}
