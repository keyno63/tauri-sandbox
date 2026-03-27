const { invoke } = window.__TAURI__.core;

const fileList = document.querySelector("#file-list");
const directoryPath = document.querySelector("#directory-path");
const statusText = document.querySelector("#status-text");
const reloadButton = document.querySelector("#reload-button");
const emptyStateTemplate = document.querySelector("#empty-state-template");

function formatSize(size) {
  if (size == null) {
    return "-";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let value = size;
  let unitIndex = -1;

  do {
    value /= 1024;
    unitIndex += 1;
  } while (value >= 1024 && unitIndex < units.length - 1);

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function renderRows(items) {
  fileList.replaceChildren();

  if (items.length === 0) {
    fileList.append(emptyStateTemplate.content.cloneNode(true));
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const item of items) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.textContent = item.name;

    const kindCell = document.createElement("td");
    const kindBadge = document.createElement("span");
    kindBadge.className = `kind kind-${item.kind}`;
    kindBadge.textContent = item.kind;
    kindCell.append(kindBadge);

    const sizeCell = document.createElement("td");
    sizeCell.textContent = formatSize(item.size);

    row.append(nameCell, kindCell, sizeCell);
    fragment.append(row);
  }

  fileList.append(fragment);
}

async function loadFiles() {
  statusText.textContent = "取得中";
  reloadButton.disabled = true;

  try {
    const result = await invoke("list_current_dir");
    directoryPath.textContent = result.directory;
    statusText.textContent = `${result.entries.length} 件`;
    renderRows(result.entries);
  } catch (error) {
    directoryPath.textContent = "取得失敗";
    statusText.textContent = "エラー";
    fileList.replaceChildren();

    const row = document.createElement("tr");
    const messageCell = document.createElement("td");
    messageCell.colSpan = 3;
    messageCell.className = "empty-state";
    messageCell.textContent = String(error);
    row.append(messageCell);
    fileList.append(row);
  } finally {
    reloadButton.disabled = false;
  }
}

reloadButton.addEventListener("click", () => {
  void loadFiles();
});

void loadFiles();
