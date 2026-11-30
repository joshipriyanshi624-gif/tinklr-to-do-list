let tasks = JSON.parse(localStorage.getItem('tinkel_final')) || [];
let currentFilter = 'all';
let alarmAudio = document.getElementById('alarmAudio');
let customAudioURL = null;

// Tune change pe custom upload dikhao
document.getElementById('alarmTune').addEventListener('change', function(){
  document.getElementById('customUpload').style.display = this.value === 'custom' ? 'block' : 'none';
});

// Custom MP3 upload
document.getElementById('customFile').addEventListener('change', function(e){
  let file = e.target.files[0];
  if(file){
    customAudioURL = URL.createObjectURL(file);
    alert("Tune lag gayi! " + file.name + " ab alarm me bajega 🎵");
  }
});

function askNotification(){
  if("Notification" in window){
    Notification.requestPermission().then(p=>{
      if(p==="granted") alert("Ho gaya! Ab reminder + alarm aayega 🔔");
      else alert("Notification block kar diya, fir se allow karo");
    });
  } else alert("Is browser me notification nahi chalega");
}

function save(){ localStorage.setItem('tinkel_final', JSON.stringify(tasks)); }

function playAlarm(){
  let tune = document.getElementById('alarmTune').value;
  let src = "";
  if(tune === 'beep') src = "https://actions.google.com/sounds/v1/alarms/beep_short.ogg";
  if(tune === 'alarm') src = "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg";
  if(tune === 'bell') src = "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm.ogg";
  if(tune === 'custom') src = customAudioURL || "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg";
  alarmAudio.src = src;
  alarmAudio.play().catch(()=>{});
  document.getElementById('stopAlarmBox').style.display = 'block';
  if(navigator.vibrate) navigator.vibrate([500,200,500,200,500,200,500]);
}

function stopAlarm(){
  alarmAudio.pause();
  alarmAudio.currentTime = 0;
  document.getElementById('stopAlarmBox').style.display = 'none';
  if(navigator.vibrate) navigator.vibrate(0);
}

function testAlarm(){
  playAlarm();
  setTimeout(()=>{ if(confirm("Alarm baj raha hai? STOP dabake band karo")) stopAlarm(); }, 1000);
}

function scheduleReminder(task){
  if(!task.date || !task.time) return;
  let taskTime = new Date(task.date + "T" + task.time).getTime();
  let now = Date.now();
  let diff = taskTime - now;
  if(diff > 0 && diff < 7*24*60*60*1000){
    setTimeout(()=>{
      let t = tasks.find(x=>x.id===task.id);
      if(t && !t.done){
        playAlarm();
        if(Notification.permission==="granted"){
          new Notification("⏰ Tinkel Reminder!", {body: task.text + " - Ab iska time ho gaya hai!", icon:"https://cdn-icons-png.flaticon.com/512/1827/1827312.png"});
        } else {
          alert("⏰ REMINDER: " + task.text + " ka time ho gaya hai!");
        }
      }
    }, diff);
  }
}

function render(){
  let list = document.getElementById('taskList');
  list.innerHTML='';
  let todayStr = new Date().toISOString().slice(0,10);
  let filtered = tasks.filter(t=>{
    if(currentFilter==='active') return !t.done;
    if(currentFilter==='done') return t.done;
    if(currentFilter==='today') return t.date===todayStr;
    return true;
  });
  if(filtered.length===0) list.innerHTML = '<p style="text-align:center;color:#999;padding:20px">Koi task nahi hai. Upar se naya task add karo 👆</p>';
  filtered.forEach(t=>{
    let li = document.createElement('li');
    if(t.done) li.classList.add('done');
    let badgeColor = t.priority==='High'?'high':t.priority==='Medium'?'medium':'low';
    li.innerHTML = `
      <div class="task-top">
        <div>
          <div class="task-text" onclick="toggleTask('${t.id}')">${t.done?'✅':'⭕'} ${t.text}</div>
          <div class="task-meta">📅 ${t.date} &nbsp; ⏰ ${t.time} &nbsp; 🔊 ${t.tune || 'Alarm'} &nbsp; ${t.note ? '<br>📝 '+t.note : ''}</div>
        </div>
        <span class="badge ${badgeColor}">${t.priority}</span>
      </div>
      <div class="actions">
        <button class="btn-done" onclick="toggleTask('${t.id}')">${t.done?'Undo Karo':'Done Karo ✓'}</button>
        <button class="btn-remind" onclick="testRemind('${t.id}')">🔔 Test Reminder</button>
        <button class="btn-del" onclick="deleteTask('${t.id}')">Delete</button>
      </div>`;
    list.appendChild(li);
  });
  let doneCount = tasks.filter(t=>t.done).length;
  document.getElementById('countText').innerText = `Total: ${tasks.length} tasks | Done: ${doneCount} | Pending: ${tasks.length-doneCount}`;
}

function addTask(){
  let text = document.getElementById('taskInput').value.trim();
  let date = document.getElementById('taskDate').value;
  let time = document.getElementById('taskTime').value;
  let priority = document.getElementById('taskPriority').value;
  let note = document.getElementById('taskNote').value.trim();
  let tune = document.getElementById('alarmTune').value;
  if(!text){ alert('Pehle task likho!'); return; }
  if(!date || !time){ alert('Date aur Time dono daalo, warna reminder kaise aayega?'); return; }
  let task = {id: Date.now().toString(), text, date, time, priority, note, tune, done:false};
  tasks.push(task);
  save(); scheduleReminder(task); render();
  document.getElementById('taskInput').value=''; document.getElementById('taskNote').value='';
  alert('Task add ho gaya! Us time pe Notification + Alarm dono aayenge 🔔⏰');
}
function toggleTask(id){ let t=tasks.find(x=>x.id===id); if(t) t.done=!t.done; save(); render(); }
function deleteTask(id){ tasks=tasks.filter(x=>x.id!==id); save(); render(); }
function testRemind(id){
  let t=tasks.find(x=>x.id===id);
  playAlarm();
  if(Notification.permission==="granted") new Notification("⏰ Tinkel Test Reminder!", {body: t.text});
  else alert("Test Reminder: "+t.text);
}
function filterTask(f){
  currentFilter=f;
  document.querySelectorAll('.filters button').forEach(b=>b.classList.remove('active'));
  document.getElementById('btn-'+f).classList.add('active');
  render();
}
tasks.forEach(scheduleReminder);
document.getElementById('taskDate').value = new Date().toISOString().slice(0,10);
render();