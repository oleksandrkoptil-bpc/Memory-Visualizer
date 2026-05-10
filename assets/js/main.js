const initialUser = {
  id: 1,
  name: 'Olena Kovalenko',
  role: 'Frontend Student',
  isActive: true,
  address: {
    city: 'Kyiv',
    street: 'JavaScript Avenue',
  },
  skills: ['HTML', 'CSS', 'JavaScript'],
};

const state = {
  originalUser: null,
  copiedUser: null,
  copyType: null,
  timeline: ['App initialized. No object exists in memory yet.'],
};

const elements = {
  originalOutput: document.querySelector('[data-original-output]'),
  copyOutput: document.querySelector('[data-copy-output]'),
  originalBadge: document.querySelector('[data-original-badge]'),
  copyBadge: document.querySelector('[data-copy-badge]'),
  statusBadge: document.querySelector('[data-status-badge]'),
  topLevelStatus: document.querySelector('[data-top-level-status]'),
  addressStatus: document.querySelector('[data-address-status]'),
  latestAction: document.querySelector('[data-latest-action]'),
  timeline: document.querySelector('[data-timeline]'),
  actions: document.querySelector('.actions'),
};

const buttons = {
  create: document.querySelector('[data-action="create"]'),
  copy: document.querySelector('[data-action="copy"]'),
  mutate: document.querySelector('[data-action="mutate"]'),
  clone: document.querySelector('[data-action="clone"]'),
};

function cloneWithStructuredClone(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value));
}

function createUser() {
  state.originalUser = cloneWithStructuredClone(initialUser);
  state.copiedUser = null;
  state.copyType = null;
  addTimelineItem('Created original user object in memory.');
  render();
}

function copyUser() {
  if (!state.originalUser) return;

  state.copiedUser = { ...state.originalUser };
  state.copyType = 'shallow';
  addTimelineItem('Created a shallow copy. Nested values still share references.');
  render();
}

function mutateCopy() {
  if (!state.copiedUser) return;

  state.copiedUser.name = 'Copied User';
  state.copiedUser.address.city = 'Lviv';
  state.copiedUser.skills.push('DOM');

  const nestedMessage =
    state.copyType === 'shallow'
      ? 'Nested mutation affected the original object too.'
      : 'Nested mutation stayed inside the deep clone.';

  addTimelineItem(`Mutated copied user. ${nestedMessage}`);
  render();
}

function deepCloneUser() {
  if (!state.originalUser) return;

  state.copiedUser = cloneWithStructuredClone(state.originalUser);
  state.copyType = 'deep';
  addTimelineItem('Created a deep clone. Nested references are now independent.');
  render();
}

function resetApp() {
  state.originalUser = null;
  state.copiedUser = null;
  state.copyType = null;
  state.timeline = ['App reset. No object exists in memory yet.'];
  render();
}

function addTimelineItem(message) {
  state.timeline = [message, ...state.timeline].slice(0, 5);
}

function getReferenceStatus() {
  if (!state.originalUser || !state.copiedUser) {
    return {
      badge: state.originalUser ? 'created' : 'ready',
      topLevel: state.originalUser ? 'Only original exists' : 'Not created yet',
      address: state.originalUser ? 'Only original exists' : 'Not created yet',
      latest: state.timeline[0],
    };
  }

  const sameTopLevel = Object.is(state.originalUser, state.copiedUser);
  const sameAddress = Object.is(state.originalUser.address, state.copiedUser.address);

  return {
    badge: state.copyType === 'deep' ? 'deep clone' : 'shallow copy',
    topLevel: sameTopLevel ? 'Same heap reference' : 'Different heap references',
    address: sameAddress ? 'Shared nested reference' : 'Independent nested reference',
    latest: state.timeline[0],
  };
}

function renderObject(element, value) {
  element.textContent = JSON.stringify(value ?? {}, null, 2);
}

function renderTimeline() {
  elements.timeline.innerHTML = state.timeline
    .map((item) => `<li>${item}</li>`)
    .join('');
}

function updateButtons() {
  buttons.copy.disabled = !state.originalUser;
  buttons.clone.disabled = !state.originalUser;
  buttons.mutate.disabled = !state.copiedUser;
}

function render() {
  const status = getReferenceStatus();

  renderObject(elements.originalOutput, state.originalUser);
  renderObject(elements.copyOutput, state.copiedUser);
  renderTimeline();
  updateButtons();

  elements.originalBadge.textContent = state.originalUser ? 'created' : 'empty';
  elements.copyBadge.textContent = state.copyType ?? 'empty';
  elements.statusBadge.textContent = status.badge;
  elements.topLevelStatus.textContent = status.topLevel;
  elements.addressStatus.textContent = status.address;
  elements.latestAction.textContent = status.latest;
}

function handleActionClick(event) {
  const button = event.target.closest('[data-action]');

  if (!button) return;

  const actions = {
    create: createUser,
    copy: copyUser,
    mutate: mutateCopy,
    clone: deepCloneUser,
    reset: resetApp,
  };

  actions[button.dataset.action]?.();
}

elements.actions.addEventListener('click', handleActionClick);
render();
