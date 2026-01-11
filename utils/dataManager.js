const fs = require('fs').promises;
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'data.json');

async function loadData() {
  try {
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveData({});
      return {};
    }
    return {};
  }
}

async function saveData(data) {
  try {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Erreur sauvegarde data.json:', error);
  }
}

async function initGuild(guildId) {
  const data = await loadData();
  if (!data[guildId]) {
    data[guildId] = {
      pseudos: {},
      members: {},
      configuredRoles: [],
      rolePrefixes: {},
      effectifPanel: null
    };
    await saveData(data);
  }
  
  let needsSave = false;
  
  if (!data[guildId].configuredRoles) {
    data[guildId].configuredRoles = [];
    needsSave = true;
  }
  if (!data[guildId].rolePrefixes) {
    data[guildId].rolePrefixes = {};
    needsSave = true;
  }
  if (!Object.prototype.hasOwnProperty.call(data[guildId], 'effectifPanel')) {
    data[guildId].effectifPanel = null;
    needsSave = true;
  }
  if (!data[guildId].members) {
    data[guildId].members = {};
    needsSave = true;
  }
  
  if (needsSave) {
    await saveData(data);
  }
  
  return data[guildId];
}

async function deleteGuild(guildId) {
  const data = await loadData();
  if (data[guildId]) {
    delete data[guildId];
    await saveData(data);
  }
}

async function getGuildData(guildId) {
  const data = await loadData();
  return data[guildId] || null;
}

async function updateGuildData(guildId, updateFn) {
  const data = await loadData();
  if (!data[guildId]) {
    data[guildId] = {
      pseudos: {},
      members: {},
      configuredRoles: [],
      rolePrefixes: {},
      effectifPanel: null
    };
  }
  if (!data[guildId].configuredRoles) {
    data[guildId].configuredRoles = [];
  }
  if (!data[guildId].rolePrefixes) {
    data[guildId].rolePrefixes = {};
  }
  if (!Object.prototype.hasOwnProperty.call(data[guildId], 'effectifPanel')) {
    data[guildId].effectifPanel = null;
  }
  if (!data[guildId].members) {
    data[guildId].members = {};
  }
  
  const updatedData = updateFn(data[guildId]);
  data[guildId] = updatedData;
  await saveData(data);
  return updatedData;
}

async function setEffectifPanel(guildId, panelInfo) {
  return updateGuildData(guildId, data => {
    data.effectifPanel = panelInfo;
    return data;
  });
}

async function setRolePrefix(guildId, roleId, prefix) {
  return updateGuildData(guildId, data => {
    if (!data.rolePrefixes) {
      data.rolePrefixes = {};
    }
    if (prefix) {
      data.rolePrefixes[roleId] = prefix;
    } else {
      delete data.rolePrefixes[roleId];
    }
    return data;
  });
}

async function getRolePrefixes(guildId) {
  const data = await getGuildData(guildId);
  return data?.rolePrefixes || {};
}

module.exports = {
  loadData,
  saveData,
  initGuild,
  deleteGuild,
  getGuildData,
  updateGuildData,
  setEffectifPanel,
  setRolePrefix,
  getRolePrefixes
};
