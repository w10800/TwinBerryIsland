// Advance the real cabin controller in a disposable, RAF-paused test
// page. Initial position is always supplied by the walking test itself.
function waitRide10(required=false){
 const trip=Lift10.state;
 if(!trip){
    if(required)throw Error('电梯未发车 · '+$('toast').textContent);
    return 0
 }
 let n=0;
 while(Lift10.active&&n++<1430){
    state.time+=.041;Trips.tick(.041);
    if(n%14===0||!Lift10.active){moveView(state.time,.041);Trips.cast(state.time,.041)}
 }
 if(Lift10.active||!trip.finished)throw Error('电梯行程中断 · '+trip.title);
 return n
}
