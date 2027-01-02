const taskListElement = document.querySelector('.js-task-list');
const addButtonElement = document.querySelector('.js-add-button');

const taskNameInputElement = document.querySelector('.js-task-name-input');
const statusInputElement = document.querySelector('.js-status-input');
const subjectInputElement = document.querySelector('.js-subject-input');
const dueDateInputElement = document.querySelector('.js-due-date-input');
const doDateInputElement = document.querySelector('.js-do-date-input');
const notesInputElement = document.querySelector('.js-notes-input');

const todoListButtonElement = document.querySelector('.js-to-do-button');
const pomodoroTimerButtonElement = document.querySelector('.js-pomodoro-timer-button');
const leaderboardButtonElement = document.querySelector('.js-leaderboard-button');
const settingsButtonElement = document.querySelector('.js-account-settings-button')

const taskListPageElement = document.querySelector('.task-list-area');
const pomodoroPageElement = document.querySelector('.pomodoro-timer-page');
const leaderboardPageElement = document.querySelector('.leaderboard-page');
const settingsPageElement = document.querySelector('.settings-page')

const googleSigninMobileElement = document.querySelector('.js-google-button-mobile')
const googleSigninDesktopElement = document.querySelector('.js-google-button-desktop')

const presetSelectorElement = document.querySelector('.js-preset-selector');
const subjectSelectorElement = document.querySelector('.js-subject-selector')

const apiBase = '';
let isSignedIn = false;

let taskListRaw = [];
let appDataRaw = {};

let taskList = [];
let appData = {};

let subjectCombinationPresets = {primary: {
  name: "Primary School", 
  subjects: [
    "English", 
    "Math", 
    "Science", 
    "Mother Tongue", 
    "Higher Mother Tongue",
    'CCA'
  ],
  defaultChecked: [
    "English", 
    "Math", 
    "Science", 
    "Mother Tongue",
    'CCA'
  ]}, 

  lowerSecondary: {
    name: "Lower Secondary", 
    subjects: [
      'English',
      'Math',
      'Science',
      'Mother Tongue',
      'Higher Mother Tongue',
      'Geography',
      'History',
      'Literature',
      'Art',
      'Design & Technology',
      'Food & Consumer Education',
      'Music',
      'Physical Education',
      'CCE',
      'CCA'
    ],
    defaultChecked: [
      'English',
      'Math',
      'Science',
      'Mother Tongue',
      'Geography',
      'History',
      'Literature',
      'CCA'
  ]},
  
  upperSecondary: {
    name: "Upper Secondary",
    subjects: [
      'English',
      'Math',
      'Additional Math',
      'Mother Tongue',
      'Higher Mother Tongue',
      'Physics',
      'Chemistry',
      'Biology',
      'Combined Science',
      'Social Studies',
      'Geography',
      'History',
      'Literature',
      'Principles of Accounts',
      'Computing',
      'Art',
      'Design & Technology',
      'Nutrition & Food Science',
      'CCA'
    ],
    defaultChecked: [
      'English',
      'Math',
      'Additional Math',
      'Mother Tongue',
      'Physics',
      'Chemistry',
      'Social Studies',
      'CCA'
  ]},
  jc: {
    name: "JC",
    subjects: [
      // Compulsory / Core
      "General Paper",
      "Project Work",
      "Mother Tongue",
      
      // Math & Computing
      "H2 Math",
      "H1 Math",
      "H2 Further Math",
      "H2 Computing",
      
      // Sciences
      "H2 Physics",
      "H2 Chemistry",
      "H2 Biology",
      "H1 Physics",
      "H1 Chemistry",
      "H1 Biology",
      
      // Humanities & Arts
      "H2 Economics",
      "H1 Economics",
      "H2 History",
      "H1 History",
      "H2 Geography",
      "H1 Geography",
      "H2 Literature",
      "H1 Literature",
      
      // Non-Academic
      "CCA"
    ],
    defaultChecked: [
      "General Paper",
      "Project Work",
      "Mother Tongue",
      "H2 Math",
      "H2 Economics"
    ]},

    poly: {
      name: "Polytechnic",
      subjects: [
        // Semester Modules (Typical load is 4–6 modules)
        "Core Module 1",
        "Core Module 2",
        "Core Module 3",
        "Core Module 4",
        "Elective / Specialization",
        "General Studies / Common Core",
        
        // Major Deliverables & Non-Academic
        "Group Project / FYP",
        "Lab / Practical",
        "Internship / Attachment",
        "CCA / Student Life"
      ],
      defaultChecked: [
        "Core Module 1",
        "Core Module 2",
        "Core Module 3",
        "General Studies / Common Core",
        "Group Project / FYP"
      ]}      
  };

async function getTasks() {
  try {
    const res = await fetch('/app/todos', {
      method: "GET",
      credentials: "include"
    })
    
    if (!res.ok) {
      throw new Error (`Error: ${res.status}`)
    }

    const data = await res.json();
    taskListRaw = data.tasks;
    if (!Array.isArray(taskListRaw)) {
      throw new Error ('Server sent malformed data')
    }
    taskList = taskListRaw
    return true;
  } catch (err) {
    try {
      taskListRaw = JSON.parse(localStorage.getItem('taskList'));
      if (!taskListRaw) {
        throw new Error ('No such item in localStorage')
      } else if (!Array.isArray(taskListRaw)) {
        throw new Error ('localStorage copy malformed')
      } else {
        for (let i = taskListRaw.length - 1; i >= 0; i--) {
          const value = taskListRaw[i];
          if (
            !value ||
            !inputCheckStrings(value.name) ||
            !inputCheckDropdown(statusInputElement, value.status) ||
            !inputCheckDropdown(subjectInputElement, value.subject) ||
            !inputCheckDates(value.dueDate) ||
            !inputCheckDates(value.doDate) ||
            !inputCheckStrings(value.notes, false)
          ) {
            taskListRaw.splice(i, 1);
          }
        }
        taskList = taskListRaw
        return true
      }
    } catch (err) {
      console.log("Failed to load tasks from server and localStorage:", err);
      taskList = []
      return true
    }
  }
}

async function getAppdata() {
  const defaultAppData = {
    theme: 1,
    coins: 0,
    username: 'user',
    userPicture: 'defaultGuestPic.jpg',
    lastPage: 1,
    subjects: ["English", "Math", "Science", "Mother Tongue"],
    subjectsPreset: "primary",
    statuses: ["Not Started", "In Progress", "Complete"]
  };
  
  
  function validateAndSetAppData(raw) {
    if (!raw.userPicture) raw.userPicture = 'defaultGuestPic.jpg'

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      appData = defaultAppData
      return false;
    }
  
    let isValid = true;
    if (raw.theme !== 1 && raw.theme !== 0) isValid = false;
    if (typeof raw.coins !== 'number' || Number.isNaN(raw.coins)) isValid = false;
    if (typeof raw.username !== 'string' && typeof raw.username !== 'number') isValid = false;
    if (typeof raw.userPicture !== 'string' || !raw.userPicture) isValid = false;
    if (typeof raw.lastPage !== 'number') isValid = false;
    if (!Object.hasOwn(subjectCombinationPresets, raw.subjectPreset)) isValid = false;

    if (isValid) {
      appData = raw;
      return true;
    } else {
      appData = defaultAppData;
      return false;
    }
  }

  try {
    const res = await fetch('/app/profile', {
      method: "GET",
      credentials: "include"
    });
    if (res.status === 401) {
      return false
    }

    if (!res.ok) {
      throw new Error(`Error: ${res.status}`);
    }

    const data = await res.json();
    appDataRaw = data.appData;
    validateAndSetAppData(appDataRaw);
    return true; // Signed in (server succeeded)
  } catch (err) {
    try {
      appDataRaw = JSON.parse(localStorage.getItem('appData'));
      const appDataValid = validateAndSetAppData(appDataRaw?.appData ?? appDataRaw);
      if (!appDataValid) throw new Error(`Error: localStorage error`);
      return false
    } catch (storageErr) {
      console.log("Failed to load appData from server and localStorage:", storageErr);
      appData = defaultAppData;
      return false; // Offline / signed out
    }
  }
}

async function init() {
  isSignedIn = await getAppdata();
  if (isSignedIn === true && appData.guestSecret) {isSignedIn = false}

  if (isSignedIn) {
    googleSigninMobileElement.classList.add('hidden');
    googleSigninDesktopElement.classList.add('hidden');
    document.querySelector('.js-unsaved-mobile').classList.add('hidden');
    document.querySelector('.js-unsaved-desktop').classList.add('hidden');
  } else {
    googleSigninMobileElement.classList.remove('hidden');
    googleSigninDesktopElement.classList.remove('hidden');
    document.querySelector('.js-unsaved-mobile').classList.remove('hidden');
    document.querySelector('.js-unsaved-desktop').classList.remove('hidden');
    let guestSecret = localStorage.getItem('guestSecret');
    if (!guestSecret) guestSecret = null
    const res = await fetch('/auth/guest', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      credentials: 'include',
      body: JSON.stringify({'guestSecret': guestSecret })
    })

    if (!res.ok) return false
    const data = await res.json()
    guestSecret = data.guestSecret;
    localStorage.setItem('guestSecret', guestSecret)
  }

  // Syncs server and localStorage
  await getTasks();
  await getAppdata();
  updateLocalStorage();

  // Builds out the page using the information
  updateSidebar();
  updateTaskInputRow();
  subjectSettingsRenderer(appData.subjectPreset, appData.subjects, false);
  activePageRender(appData.lastPage, false);
  renderToDoList();
}

function updateTaskInputRow() {
  statusInputElement.options.length = 0;
  subjectInputElement.options.length = 0;

  for (let i = 0; i < appData.statuses.length; i++) {
    const status = appData.statuses[i];
    const option = new Option(status, status);
    statusInputElement.add(option);
  }

  for (let i = 0; i < appData.subjects.length; i++) {
    const subject = appData.subjects[i];
    const option = new Option(subject, subject);
    subjectInputElement.add(option);
  }
}

function updateLocalStorage() {
  localStorage.setItem('taskList', JSON.stringify(taskList));
  localStorage.setItem('appData', JSON.stringify(appData));
}

init()

function activePageRender(activePage, updateDatabase) {
  if (activePage === 1) {
    todoListButtonElement.classList.add('active-tab');
    pomodoroTimerButtonElement.classList.remove('active-tab');
    leaderboardButtonElement.classList.remove('active-tab');
    settingsButtonElement.classList.remove('active-tab-settings')

    taskListPageElement.classList.remove('hidden');
    pomodoroPageElement.classList.add('hidden');
    leaderboardPageElement.classList.add('hidden');
    settingsPageElement.classList.add('hidden');

    appData.lastPage = 1;
  }

  if (activePage === 2) {
    todoListButtonElement.classList.remove('active-tab');
    pomodoroTimerButtonElement.classList.add('active-tab')
    leaderboardButtonElement.classList.remove('active-tab');
    settingsButtonElement.classList.remove('active-tab-settings')

    taskListPageElement.classList.add('hidden');
    pomodoroPageElement.classList.remove('hidden');
    leaderboardPageElement.classList.add('hidden');
    settingsPageElement.classList.add('hidden');

    appData.lastPage = 2;
  }

  if (activePage === 3) {
    todoListButtonElement.classList.remove('active-tab');
    pomodoroTimerButtonElement.classList.remove('active-tab');
    leaderboardButtonElement.classList.add('active-tab');
    settingsButtonElement.classList.remove('active-tab-settings')

    taskListPageElement.classList.add('hidden');
    pomodoroPageElement.classList.add('hidden');
    leaderboardPageElement.classList.remove('hidden');
    settingsPageElement.classList.add('hidden');

    appData.lastPage = 3;
  }

  if (activePage === 4) {
    todoListButtonElement.classList.remove('active-tab');
    pomodoroTimerButtonElement.classList.remove('active-tab');
    leaderboardButtonElement.classList.remove('active-tab');
    settingsButtonElement.classList.add('active-tab-settings')

    taskListPageElement.classList.add('hidden');
    pomodoroPageElement.classList.add('hidden');
    leaderboardPageElement.classList.add('hidden');
    settingsPageElement.classList.remove('hidden');

    appData.lastPage = 4;
  }
  
  updateLocalStorage();
  if (updateDatabase) updateAppdata();
}

function updateSidebar() {
  const coinsCountElement = document.querySelector('.js-coin-count');
  const profileImageElement = document.querySelector('.js-user-profile-picture');
  const usernameElement = document.querySelector('.js-username');

  coinsCountElement.textContent = `${appData.coins} coins`
  profileImageElement.setAttribute('src', appData.userPicture);
  usernameElement.textContent = appData.username
}

async function googleSignin(response) {
  const token = response.credential;
  const body = JSON.stringify({token: token});
  const res = 
  await fetch(apiBase + '/auth/googleToken', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    credentials: 'include',
    body: body
  })
  if (!res.ok) return;
  let data = await res.json()
  if (data.clearGuestSecret) localStorage.removeItem('guestSecret');
  await init();
}

function getOffsetDateString(daysOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const formatted = `${year}-${month}-${day}`;
  return inputCheckDates(formatted) ? formatted : '';
}

async function addTask(payload) {
  const res = await fetch(apiBase + "/app/todos", {
    method: 'POST',
    headers: {"Content-Type": "application/json"},
    credentials: "include",
    body: JSON.stringify({task: payload})
  })
  if (!res.ok) return;
  const data = await res.json();
  const taskAdded = data?.task ?? data;
  taskList.push(taskAdded);
  updateLocalStorage();
  renderToDoList();
}

function renderToDoList() {
  let taskListHTML = '';
  reorderTaskList()
  let subjects = '';
  for (let i = 0; i < appData.subjects.length; i++) {
    const subject = appData.subjects[i];
    replaceSymbolsHTMLEntities(subject);
    subjects += `<option>${subject}</option>`
  }

  let statuses = '';
  for (let i = 0; i < appData.statuses.length; i++) {
    const status = appData.statuses[i];
    replaceSymbolsHTMLEntities(status);
    statuses += `<option>${status}</option>`
  }
  taskList.forEach((value, index) => {
    const taskId = value.id
    const taskName = replaceSymbolsHTMLEntities(value.name);
    const doDate = replaceSymbolsHTMLEntities(value.doDate);
    const dueDate = replaceSymbolsHTMLEntities(value.dueDate);
    const rawNotes = value.notes === 'Add notes...' ? '' : (value.notes || '');
    const notes = replaceSymbolsHTMLEntities(rawNotes);
    const urgency = getUrgency(taskId).name;

    taskListHTML += `
      <div class="task-card">
        <div class="first-row">
          <textarea class="update task-name-update js-text-update" data-field="name" data-id="${taskId}" data-required="true">${taskName}</textarea>

          <div class="card-column-two">
            <p class="urgency js-urgency" data-id="${taskId}">${urgency}</p>
            <select id="subject-${index}" class="update js-dropdown-update subject-update" data-field="subject"  data-id="${taskId}" data-required="true">
              ${subjects}
            </select>
            <select class="update js-dropdown-update status-update" data-field="status" data-id="${taskId}" data-required="true">
              ${statuses}
            </select>
          </div>
        </div>

        <div class="date-row">
          <div class="date-row-section">
            <label for="do-date-${index}">Do Date</label>
            <input type="date" class="update js-date-update" data-field="doDate" value="${doDate}" id="do-date-${index}" data-id="${taskId}" data-required="false">
          </div>
          <div class="date-row-section">
            <label for="due-date-${index}">Due Date</label>
            <input type="date" class="update js-date-update" data-field="dueDate" value="${dueDate}" id="due-date-${index}" data-id="${taskId}" data-required="false">
          </div>
        </div>

        <div class="notes-section">
          <label class="label" for="notes-${index}">Notes</label>
          <div class="third-row">
            <input class="update js-text-update notes-update" data-field="notes" value="${notes}" placeholder="Add notes..." id="notes-${index}" data-id="${taskId}" data-required="false">
            <button type="button" class="js-delete-button delete-button" data-id="${taskId}">Delete</button>
          </div>
        </div>
      </div>
    `;
  });

  taskListElement.innerHTML = taskListHTML;
  localStorage.setItem('taskList', JSON.stringify(taskList));

  document.querySelectorAll('.js-dropdown-update').forEach((dropdownField) => {
    const taskId = dropdownField.dataset.id;
    const field = dropdownField.dataset.field;
    const task = getTaskFromId(taskId);

    if (!task) return

    const savedValue = task[field];
    let exists = false;
    for (let i = 0; i < dropdownField.options.length; i++) {
      if (dropdownField.options[i].value === savedValue) {
        exists = true;
        break;
      }
    }

    if (!exists && savedValue) {
      dropdownField.classList.add('invalid');
      dropdownField.title = `Previously: ${savedValue}`;
      return;
    }

    dropdownField.value = task[field];
  });

  attachListeners();
}

function getTaskFromId (taskId) {
  for (let i = 0; i < taskList.length; i++) {
    const expectedTask = taskList[i]
    const expectedTaskId = expectedTask.id
    if (expectedTaskId === taskId) {
      return expectedTask
    } else {
      continue
    }
  }

  return false
}

function getUrgency(taskId) {
  const todayDate = getLocalOSDateString();
  const task = getTaskFromId(taskId);

  if (!task) return {name: 'Task Error', className: 'urgency-red', urgency: 1};
  
  const doDate = task.doDate;
  const dueDate = task.dueDate;
  const status = task.status;

  if (status === 'Complete') return {name: 'Completed', className: 'urgency-green', urgency: 8};

  if (todayDate === false) return {name: 'Date Error', className: 'urgency-red', urgency: 1};
  if (doDate && dueDate && doDate > dueDate) return {name: 'Invalid Dates', className: 'urgency-red', urgency: 1};
  if (dueDate && dueDate < todayDate) return {name: 'Past Due', className: 'urgency-red', urgency: 2};
  if (dueDate && dueDate === todayDate) return {name: 'Due Today', className: 'urgency-red', urgency: 3};
  if (doDate && doDate < todayDate) return {name: 'Past To-Do Date', className: 'urgency-orange', urgency: 4};
  if (doDate && doDate === todayDate) return {name: 'Do Today', className: 'urgency-orange', urgency: 5};
  if (doDate === '' || dueDate === '') return {name: 'Incomplete Dates', className: 'urgency-orange', urgency: 7};

  return {name: 'Upcoming', className: 'urgency-white', urgency: 6};
}

function reorderTaskList() {
  const reorderedTaskList = [];
  const priority = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
    8: []
  }
  for (let priorityLevel = 1; priorityLevel <= Object.keys(priority).length; priorityLevel++) {
    for (let i = 0; i < taskList.length; i++) {
      const taskId = taskList[i].id;
      const urgency = getUrgency(taskId)
      const writeList = priority[priorityLevel]
      if (urgency.urgency === priorityLevel) {
        writeList.push(taskList[i]);
      } else {
        continue
      }
    }

    if (priorityLevel !== 8) {
      priority[priorityLevel].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0; // Both tasks no due date so tie (0)
        if (!a.dueDate) return 1;               // Task A doesn't have due date and Task B has due date so Task B wins by default (1)
        if (!b.dueDate) return -1;              // Task B doesn't have due date and Task A has due date so Task A wins by default (-1)

        return a.dueDate.localeCompare(b.dueDate); // Both Task A and B have dates so localeCompare returns 1, 0 or -1 (works because it checks the numbers left to right)
      })
    }

    for (let i = 0; i < priority[priorityLevel].length; i++) {
      const task = priority[priorityLevel][i];
      reorderedTaskList.push(task);
    }
  }
  taskList = reorderedTaskList;
}

function attachListeners() {
  document.querySelectorAll('.js-urgency').forEach((urgencyElement) => {
    const taskId = urgencyElement.dataset.id;
    const urgency = getUrgency(taskId);
    const text = urgency.name;
    const className = urgency.className;

    urgencyElement.className = 'js-urgency urgency';
    urgencyElement.classList.add(className);
    urgencyElement.innerHTML = text;
  });

  document.querySelectorAll('.js-delete-button').forEach((deleteButton) => {
    const taskId = deleteButton.dataset.id;
    deleteButton.addEventListener('click', () => {
      deleteTask(taskId, true);
    });
  });

  document.querySelectorAll('.js-text-update').forEach((textElement) => {
    textElement.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        textElement.blur();
      }
    });

    textElement.addEventListener('change', async () => {
      const fieldName = textElement.dataset.field;
      const taskId = textElement.dataset.id;
      const newInput = textElement.value;
      const isRequired = textElement.dataset.required === 'true';

      const task = getTaskFromId(taskId)
      if (!task) return

      if (inputCheckStrings(newInput, isRequired)) {
        const serverUpdated = await updateTasks(task, fieldName, newInput)
        if (!serverUpdated) {
          return
        }
      } else {
        textElement.classList.add('invalid');
      }
    });
  });

  document.querySelectorAll('.js-date-update').forEach((dateElement) => {
    dateElement.addEventListener('change', async () => {
      const fieldName = dateElement.dataset.field;
      const taskId = dateElement.dataset.id;
      const newInput = dateElement.value;
      const isRequired = dateElement.dataset.required === 'true';

      const task = getTaskFromId(taskId)
      if (!task) return

      if (inputCheckDates(newInput, isRequired)) {
        const serverUpdated = await updateTasks(task, fieldName, newInput)
        if (!serverUpdated) {
          return
        }
      } else {
        dateElement.classList.add('invalid');
      }
    });
  });

  document.querySelectorAll('.js-dropdown-update').forEach((dropdownElement) => {
    dropdownElement.addEventListener('change', async () => {
      const fieldName = dropdownElement.dataset.field;
      const taskId = dropdownElement.dataset.id;
      const newInput = dropdownElement.value;
      const isRequired = dropdownElement.dataset.required === 'true';

      const task = getTaskFromId(taskId)
      if (!task) return

      if (inputCheckDropdown(dropdownElement, newInput, isRequired)) {
        const serverUpdated = await updateTasks(task, fieldName, newInput)
        if (!serverUpdated) {
          return
        }
      } else {
        dropdownElement.classList.add('invalid');
      }
    });
  });
}

async function updateTasks(task, fieldName, newVal) {
  if (!task) return;  
  const taskId = task.id
  const bodyRaw = {task: {id: task.id, name: task.name, subject: task.subject, status: task.status, doDate: task.doDate, dueDate: task.dueDate, notes: task.notes}}
  bodyRaw.task[fieldName] = newVal

  const body = JSON.stringify(bodyRaw)
  console.log(body)
  if (!task) return false;
  const res = await fetch('/app/todos', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body
  })
  console.log('done')
  if (!res.ok) {
    console.error(res);
    return
  };

  const data = await res.json()
  const updatedTask = data.task;
  if (!updatedTask.id || updatedTask.id !== task.id) return false

  let taskIndex = '-1';
  for (let i = 0; i < taskList.length; i++) {
    const expectedId = taskList[i].id;
    if (expectedId === taskId) {
      taskIndex = i;
      break
    }
  }

  if (taskIndex < 0) return

  taskList[taskIndex] = updatedTask;

  updateLocalStorage();
  renderToDoList();
  return true;
}

async function updateAppdata() {
  const theme = appData.theme;
  const lastPage = appData.lastPage;
  const statuses = appData.statuses;
  const subjectPreset = appData.subjectPreset;
  const subjects = appData.subjects;

  // Validation Checks
  if (typeof theme !== 'number' || typeof lastPage !== 'number') return;
  if (!Object.hasOwn(subjectCombinationPresets, subjectPreset)) return;
  for (let i = 0; i < statuses.length; i++) {
    const option = statuses[i]
    const valid = inputCheckStrings(option, true, 100);
    if (!valid) return 
  }
  for (let i = 0; i < subjects.length; i++) {
    const option = subjects[i]
    const valid = inputCheckStrings(option, true, 100);
    if (!valid) return 
  }

  const body = JSON.stringify({settings: {theme, lastPage, statuses, subjects, subjectPreset}})
  const res = await fetch('/app/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body
  })
  if (!res.ok) return;
  const resJson = await res.json()
  const appDataRaw = resJson.appData;
  if (!appDataRaw.userPicture) appDataRaw.userPicture = 'defaultGuestPic.jpg'
  appData = appDataRaw;
  renderToDoList();
  updateSidebar();
  updateTaskInputRow();
  updateLocalStorage()
}

function inputCheckStrings(input, isRequired = true, maxCharacterLimit = 500) {
  if (typeof input !== 'string') return false;
  if (!isRequired && input.trim() === '') return true;
  if (isRequired && input.trim() === '') return false;
  if (input.trim().length > maxCharacterLimit) return false;
  return true;
}

function inputCheckDates(input, isRequired = true) {
  if (typeof input !== 'string') return false;
  if (!isRequired && input.trim() === '') return true;
  if (isRequired && input.trim() === '') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input) || isNaN(Date.parse(input))) return false;
  return true;
}

function inputCheckDropdown(inputElementName, input, isRequired = true) {
  if (!isRequired && input === '') return true

  const allowedOptions = [];
  for (const option of inputElementName.options) {
    allowedOptions.push(option.value);
  }
  return allowedOptions.includes(input);
}

function replaceSymbolsHTMLEntities(input) {
  return String(input)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function validateInformation() {
  let isValid = true;
  const taskName = taskNameInputElement.value.trim();
  const status = statusInputElement.value;
  const subject = subjectInputElement.value;
  const dueDate = dueDateInputElement.value;
  const doDate = doDateInputElement.value;
  const notes = notesInputElement.value.trim();

  taskNameInputElement.classList.remove('invalid');
  statusInputElement.classList.remove('invalid');
  subjectInputElement.classList.remove('invalid');
  dueDateInputElement.classList.remove('invalid');
  doDateInputElement.classList.remove('invalid');
  notesInputElement.classList.remove('invalid');

  if (!inputCheckStrings(taskName, true)) {
    taskNameInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!inputCheckDropdown(statusInputElement, status, true)) {
    statusInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!inputCheckDropdown(subjectInputElement, subject, true)) {
    subjectInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!inputCheckDates(dueDate, false)) {
    dueDateInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!inputCheckDates(doDate, false)) {
    doDateInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!inputCheckStrings(notes, false)) {
    notesInputElement.classList.add('invalid');
    isValid = false;
  }

  if (!isValid) return;
  const payload = {
    name: taskName,
    status,
    subject,
    doDate,
    dueDate,
    notes,
  };

  addTask(payload);

  taskNameInputElement.value = '';
  statusInputElement.selectedIndex = 0;
  subjectInputElement.selectedIndex = 0;
  doDateInputElement.value = '';
  dueDateInputElement.value = '';
  notesInputElement.value = '';
}

async function deleteTask(taskId, renderUpdate) {
  const task = getTaskFromId(taskId)
  if (!task) return

  const res = await fetch('/app/todos', {
    method: "DELETE",
    headers: {"Content-Type": "application/json"},
    credentials: 'include',
    body: JSON.stringify({task: task})
  })
  if (!res.ok) {return false}
  const resJson = await res.json()
  if (resJson.message !== 'Deleted') {
    console.log('Server failed to delete')
    return false
  } 

  let taskIndex = '';
  for (let i = 0; i < taskList.length; i++) {
    const expectedId = taskList[i].id;
    if (expectedId === taskId) {
      taskIndex = i;
      break
    }
  }

  taskList.splice(taskIndex, 1)

  updateLocalStorage();
  if (renderUpdate) {
    renderToDoList();
  }
  return true
}

function getLocalOSDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const date = `${year}-${month}-${day}`;
  return inputCheckDates(date) ? date : false;
}

function subjectSettingsRenderer (preset, tickedSubjects) {
  presetSelectorElement.length = 0;

  const keys = Object.keys(subjectCombinationPresets);

  for (let i = 0; i < keys.length; i++) {
    const object = Object.values(subjectCombinationPresets)[i];
    const option = new Option(object.name, keys[i])
    presetSelectorElement.add(option);
  }

  presetSelectorElement.value = preset;
  const subjects = subjectCombinationPresets[preset].subjects;
  let subjectSelectorHTML = '';

  for (let i = 0; i < subjects.length; i++) {
    const subject = subjects[i];
    const isChecked = tickedSubjects.includes(subject) ? 'checked' : '';
    const html = `<div class="subject-card"><input type="checkbox" class="js-subject-selector-checkbox" data-subject="${subject}" ${isChecked}><p>${subject}</p></div>`
    subjectSelectorHTML += html;
  }
  subjectSelectorElement.innerHTML = subjectSelectorHTML;
  document.querySelectorAll('.js-subject-selector-checkbox').forEach((element) => {
    element.addEventListener('click', () => {
      const subject = element.dataset.subject;
      if (appData.subjects.includes(subject)) {
        appData.subjects = appData.subjects.filter(currentItem => currentItem !== subject);
      } else {
        appData.subjects.push(subject);
      }
  
      updateAppdata();
    });
  });
}

function subjectSettingUpdate () {
  const preset = presetSelectorElement.value;
  const defaultChecked = [...subjectCombinationPresets[preset].defaultChecked];

  appData.subjects = defaultChecked;
  appData.subjectPreset = preset;

  subjectSettingsRenderer(preset, defaultChecked);
  updateAppdata();
}

document.body.querySelector('.input-row').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.repeat) validateInformation();
});

presetSelectorElement.addEventListener('change', () => {
  console.log('done');
  subjectSettingUpdate()
})

addButtonElement.addEventListener('click', () => {
  validateInformation();
});

todoListButtonElement.addEventListener('click', () => {
  activePageRender(1, true)
});

pomodoroTimerButtonElement.addEventListener('click', () => {
  activePageRender(2, true)
});

leaderboardButtonElement.addEventListener('click', () => {
  activePageRender(3, true)
});

settingsButtonElement.addEventListener('click', () => {
  activePageRender(4, true)
});