const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const exclusionList = require('metro-config/src/defaults/exclusionList');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

function escapeForRegex(filePath) {
  return filePath.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&');
}

const blockedPaths = [
  '../venv',
  '../vetai-env',
  '../__pycache__',
  '../data',
  '../.git',
  '../.pytest_cache',
  '../data.zip',
  '../cattle_disease_model.h5',
];

config.resolver.blockList = exclusionList(
  blockedPaths.map((relativePath) => {
    const absolutePath = path.resolve(projectRoot, relativePath);
    return new RegExp(`${escapeForRegex(absolutePath)}($|/.*)`);
  })
);

module.exports = config;
