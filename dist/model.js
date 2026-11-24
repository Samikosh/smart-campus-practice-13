const schema = {
 title:'Room B-204 · Low-code checker',description:'Campus clock 09:00 · Existing booking 10:00–11:00',showQuestionNumbers:'off',showNavigationButtons:false,
 elements:[
 {type:'text',name:'start',title:'Start time (minutes after midnight)',inputType:'number',defaultValue:720},
 {type:'text',name:'duration',title:'Duration (minutes)',inputType:'number',defaultValue:30},
 {type:'boolean',name:'blocked',title:'Room blocked',defaultValue:false},
 {type:'expression',name:'code',title:'Reason code',expression:"iif({start} empty or {start} <= 540 or {start} > 1439 or trunc({start}) != {start}, 'START', iif({duration} empty or {duration} <= 0 or {duration} > 120 or trunc({duration}) != {duration} or {start}+{duration}>1440, 'DURATION', iif({blocked}=true,'BLOCKED',iif({start}<660 and {start}+{duration}>600,'OVERLAP','FREE'))))"},
 {type:'expression',name:'available',title:'Availability',expression:"{code}='FREE'"},
 ...Object.entries({FREE:'Available · Room is free.',OVERLAP:'Unavailable · Existing booking overlaps.',BLOCKED:'Unavailable · Room blocked.',START:'Choose a future start time within today.',DURATION:'Choose 1–120 whole minutes ending within today.'}).map(([code,title])=>({type:'html',name:'message_'+code,visibleIf:"{code}='"+code+"'",html:'<strong>'+title+'</strong>'}))
 ]};
