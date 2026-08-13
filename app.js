// =========================================================
// MEMORY BOOK CREATOR
// MOBILE RECOVERY EDITION
//
// IMPORTANT:
// - Keeps existing IndexedDB album data
// - Does NOT render the entire album at once
// - Generates lightweight thumbnails
// - Loads original photos only for the current preview page
// - Frees full-resolution image URLs when changing pages
// - Keeps backup / restore
// - Keeps layouts and cover settings
// =========================================================



// =========================================================
// LAYOUT DEFINITIONS
// =========================================================

const LAYOUTS = {

  single: {
    count: 1,
    label: "1 Photo — Luxury",
    description:
      "One large photograph with date, location and description."
  },

  full: {
    count: 1,
    label: "1 Photo — Full Page",
    description:
      "A dramatic full-page photograph with information overlaid at the bottom."
  },

  "two-horizontal": {
    count: 2,
    label: "2 Photos — Side by Side",
    description:
      "This photo and the next photo share one A4 page."
  },

  "two-vertical": {
    count: 2,
    label: "2 Photos — Stacked",
    description:
      "Two photographs stacked vertically on one page."
  },

  "three-featured": {
    count: 3,
    label: "3 Photos — Featured",
    description:
      "One large featured photo with two supporting photos."
  },

  "four-grid": {
    count: 4,
    label: "4 Photos — Grid",
    description:
      "Four photographs arranged in a balanced luxury grid."
  },

  scrapbook: {
    count: 3,
    label: "3 Photos — Scrapbook",
    description:
      "Three overlapping photo-card style memories."
  }

};



// =========================================================
// DEFAULT STATE
// =========================================================

function createDefaultState() {

  return {

    photos: [],

    bookTitle: "Our Memory Book",

    theme: "classic",

    showPageNumbers: true,

    cover: {

      enabled: true,

      title: "Our Memory Book",

      subtitle:
        "A collection of unforgettable moments",

      dateRange: "",

      photoId: "",

      style: "editorial",

      fit: "cover",

      zoom: 1,

      positionX: 50,

      positionY: 50,

      rotation: 0

    }

  };

}



let state =
  createDefaultState();



// =========================================================
// RUNTIME STATE
// =========================================================

let saveTimer = null;

let draggedPhotoId = null;

let currentPreviewIndex = 0;

let finalPreviewIndex = 0;

let finalPreviewPages = [];

let thumbnailGenerationRunning = false;

let runtimeUrls = new Set();



// =========================================================
// ELEMENTS
// =========================================================

const elements = {

  photoPicker:
    document.getElementById("photoPicker"),

  restorePicker:
    document.getElementById("restorePicker"),

  addPhotosBtn:
    document.getElementById("addPhotosBtn"),

  emptyAddBtn:
    document.getElementById("emptyAddBtn"),

  newBookBtn:
    document.getElementById("newBookBtn"),

  preflightBtn:
    document.getElementById("preflightBtn"),

  backupBtn:
    document.getElementById("backupBtn"),

  restoreBtn:
    document.getElementById("restoreBtn"),

  backupBtnSecondary:
    document.getElementById(
      "backupBtnSecondary"
    ),

  restoreBtnSecondary:
    document.getElementById(
      "restoreBtnSecondary"
    ),

  previewBookBtn:
    document.getElementById(
      "previewBookBtn"
    ),

  printBtn:
    document.getElementById("printBtn"),

  saveStatus:
    document.getElementById("saveStatus"),

  bookTitle:
    document.getElementById("bookTitle"),

  themeSelect:
    document.getElementById("themeSelect"),

  showPageNumbers:
    document.getElementById(
      "showPageNumbers"
    ),

  coverEnabled:
    document.getElementById("coverEnabled"),

  coverSettingsFields:
    document.getElementById(
      "coverSettingsFields"
    ),

  coverTitle:
    document.getElementById("coverTitle"),

  coverSubtitle:
    document.getElementById(
      "coverSubtitle"
    ),

  coverDateRange:
    document.getElementById(
      "coverDateRange"
    ),

  coverPhotoSelect:
    document.getElementById(
      "coverPhotoSelect"
    ),

  coverStyle:
    document.getElementById("coverStyle"),

  coverFit:
    document.getElementById("coverFit"),

  coverZoom:
    document.getElementById("coverZoom"),

  coverZoomValue:
    document.getElementById(
      "coverZoomValue"
    ),

  coverPositionX:
    document.getElementById(
      "coverPositionX"
    ),

  coverPositionXValue:
    document.getElementById(
      "coverPositionXValue"
    ),

  coverPositionY:
    document.getElementById(
      "coverPositionY"
    ),

  coverPositionYValue:
    document.getElementById(
      "coverPositionYValue"
    ),

  coverRotationValue:
    document.getElementById(
      "coverRotationValue"
    ),

  rotateCoverBtn:
    document.getElementById(
      "rotateCoverBtn"
    ),

  resetCoverFramingBtn:
    document.getElementById(
      "resetCoverFramingBtn"
    ),

  photoEditorList:
    document.getElementById(
      "photoEditorList"
    ),

  photoCount:
    document.getElementById("photoCount"),

  emptyEditorState:
    document.getElementById(
      "emptyEditorState"
    ),

  bookPreview:
    document.getElementById("bookPreview"),

  pageCountDisplay:
    document.getElementById(
      "pageCountDisplay"
    ),

  photoEditorTemplate:
    document.getElementById(
      "photoEditorTemplate"
    ),

  preflightModal:
    document.getElementById(
      "preflightModal"
    ),

  closePreflightBtn:
    document.getElementById(
      "closePreflightBtn"
    ),

  runPreflightAgainBtn:
    document.getElementById(
      "runPreflightAgainBtn"
    ),

  preflightPrintBtn:
    document.getElementById(
      "preflightPrintBtn"
    ),

  preflightSummary:
    document.getElementById(
      "preflightSummary"
    ),

  preflightIssues:
    document.getElementById(
      "preflightIssues"
    ),

  preflightIssueCount:
    document.getElementById(
      "preflightIssueCount"
    ),

  finalPreview:
    document.getElementById(
      "finalPreview"
    ),

  finalBookTitle:
    document.getElementById(
      "finalBookTitle"
    ),

  finalPhotoCount:
    document.getElementById(
      "finalPhotoCount"
    ),

  finalPageCount:
    document.getElementById(
      "finalPageCount"
    ),

  finalThumbnails:
    document.getElementById(
      "finalThumbnails"
    ),

  finalPageContainer:
    document.getElementById(
      "finalPageContainer"
    ),

  finalCurrentPageLabel:
    document.getElementById(
      "finalCurrentPageLabel"
    ),

  previousPageBtn:
    document.getElementById(
      "previousPageBtn"
    ),

  nextPageBtn:
    document.getElementById(
      "nextPageBtn"
    ),

  closePreviewBtn:
    document.getElementById(
      "closePreviewBtn"
    ),

  finalPrintBtn:
    document.getElementById(
      "finalPrintBtn"
    ),

  finalCheckBtn:
    document.getElementById(
      "finalCheckBtn"
    )

};



// =========================================================
// DATABASE
// =========================================================

const DATABASE_NAME =
  "MemoryBookCreator";

const DATABASE_VERSION = 1;

const STORE_NAME = "projects";

const PROJECT_KEY = "current-project";



// =========================================================
// BACKUP
// =========================================================

const BACKUP_MAGIC =
  "MEMORYBOOK7\n";

const BACKUP_VERSION = 7;



// =========================================================
// DEVICE CHECK
// =========================================================

function isIOSDevice() {

  return /iPhone|iPad|iPod/i.test(
    navigator.userAgent
  );

}



// =========================================================
// DATABASE OPEN
// =========================================================

function openDatabase() {

  return new Promise(
    function(resolve, reject) {

      const request =
        indexedDB.open(
          DATABASE_NAME,
          DATABASE_VERSION
        );

      request.onupgradeneeded =
        function(event) {

          const database =
            event.target.result;

          if (
            !database.objectStoreNames.contains(
              STORE_NAME
            )
          ) {

            database.createObjectStore(
              STORE_NAME
            );

          }

        };

      request.onsuccess =
        function() {

          resolve(
            request.result
          );

        };

      request.onerror =
        function() {

          reject(
            request.error
          );

        };

    }
  );

}



// =========================================================
// SAVE PROJECT
// =========================================================

async function saveProject() {

  try {

    setSaveStatus(
      "Saving...",
      "saving"
    );

    const database =
      await openDatabase();

    const transaction =
      database.transaction(
        STORE_NAME,
        "readwrite"
      );

    const store =
      transaction.objectStore(
        STORE_NAME
      );

    const project = {

      bookTitle:
        state.bookTitle,

      theme:
        state.theme,

      showPageNumbers:
        state.showPageNumbers,

      cover: {
        ...state.cover
      },

      photos:
        state.photos.map(
          function(photo) {

            return {

              id:
                photo.id,

              fileName:
                photo.fileName,

              width:
                photo.width,

              height:
                photo.height,

              date:
                photo.date,

              location:
                photo.location,

              description:
                photo.description,

              fit:
                photo.fit,

              zoom:
                photo.zoom,

              positionX:
                photo.positionX,

              positionY:
                photo.positionY,

              rotation:
                photo.rotation,

              pageLayout:
                photo.pageLayout,

              blob:
                photo.file

            };

          }
        ),

      savedAt:
        Date.now()

    };


    store.put(
      project,
      PROJECT_KEY
    );


    await new Promise(
      function(resolve, reject) {

        transaction.oncomplete =
          resolve;

        transaction.onerror =
          function() {

            reject(
              transaction.error
            );

          };

      }
    );


    database.close();


    setSaveStatus(
      "Saved",
      "saved"
    );

  }

  catch (error) {

    console.error(
      "Save error:",
      error
    );

    setSaveStatus(
      "Autosave unavailable",
      "error"
    );

  }

}



// =========================================================
// AUTOSAVE
// =========================================================

function scheduleSave() {

  clearTimeout(
    saveTimer
  );

  setSaveStatus(
    "Saving...",
    "saving"
  );

  saveTimer =
    setTimeout(
      saveProject,
      500
    );

}



// =========================================================
// LOAD EXISTING PROJECT
// =========================================================

async function loadProject() {

  try {

    setSaveStatus(
      "Recovering album...",
      "saving"
    );


    const database =
      await openDatabase();


    const transaction =
      database.transaction(
        STORE_NAME,
        "readonly"
      );


    const request =
      transaction
        .objectStore(
          STORE_NAME
        )
        .get(
          PROJECT_KEY
        );


    const project =
      await new Promise(
        function(resolve, reject) {

          request.onsuccess =
            function() {

              resolve(
                request.result
              );

            };

          request.onerror =
            function() {

              reject(
                request.error
              );

            };

        }
      );


    database.close();


    if (!project) {

      setSaveStatus(
        "Ready",
        "saved"
      );

      return;

    }


    releaseAllRuntimeUrls();


    releaseAllThumbnailUrls();


    state =
      createDefaultState();


    state.bookTitle =
      project.bookTitle ||
      "Our Memory Book";


    state.theme =
      project.theme ||
      "classic";


    state.showPageNumbers =
      project.showPageNumbers !== false;


    if (
      project.cover
    ) {

      state.cover = {
        ...state.cover,
        ...project.cover
      };

    }


    normalizeCover();


    state.photos =
      (project.photos || [])
        .map(
          function(savedPhoto) {

            const photo = {

              id:
                savedPhoto.id ||
                createID(),

              fileName:
                savedPhoto.fileName ||
                "Photo",

              width:
                numberOr(
                  savedPhoto.width,
                  0
                ),

              height:
                numberOr(
                  savedPhoto.height,
                  0
                ),

              date:
                savedPhoto.date ||
                "",

              location:
                savedPhoto.location ||
                "",

              description:
                savedPhoto.description ||
                "",

              fit:
                savedPhoto.fit ||
                "contain",

              zoom:
                numberOr(
                  savedPhoto.zoom,
                  1
                ),

              positionX:
                numberOr(
                  savedPhoto.positionX,
                  50
                ),

              positionY:
                numberOr(
                  savedPhoto.positionY,
                  50
                ),

              rotation:
                numberOr(
                  savedPhoto.rotation,
                  0
                ),

              pageLayout:
                LAYOUTS[
                  savedPhoto.pageLayout
                ]
                  ? savedPhoto.pageLayout
                  : "single",

              file:
                savedPhoto.blob,

              thumbUrl:
                "",

              runtimeUrl:
                ""

            };


            normalizePhoto(
              photo
            );


            return photo;

          }
        );


    ensureCoverPhoto();


    currentPreviewIndex =
      0;


    syncControls();


    renderEditorShell();


    renderCurrentPreviewPage();


    setSaveStatus(
      "Album recovered",
      "saved"
    );


    // Generate thumbnails slowly,
    // one at a time after the album UI is usable.
    setTimeout(
      generateMissingThumbnailsSequentially,
      300
    );

  }

  catch (error) {

    console.error(
      "Load error:",
      error
    );

    setSaveStatus(
      "Recovery failed",
      "error"
    );

  }

}



// =========================================================
// HELPERS
// =========================================================

function numberOr(
  value,
  fallback
) {

  const number =
    Number(value);

  return Number.isFinite(
    number
  )
    ? number
    : fallback;

}



function clamp(
  value,
  min,
  max
) {

  return Math.min(
    max,
    Math.max(
      min,
      value
    )
  );

}



function normalizeRotation(
  value
) {

  let result =
    value % 360;

  if (
    result < 0
  ) {

    result += 360;

  }

  return result;

}



function createID() {

  if (
    window.crypto &&
    crypto.randomUUID
  ) {

    return crypto.randomUUID();

  }

  return (
    Date.now() +
    "-" +
    Math.random()
      .toString(16)
      .slice(2)
  );

}



function setSaveStatus(
  text,
  className
) {

  if (
    !elements.saveStatus
  ) {

    return;

  }


  elements.saveStatus.textContent =
    text;


  elements.saveStatus.className =
    "save-status";


  if (
    className
  ) {

    elements.saveStatus
      .classList
      .add(
        className
      );

  }

}



// =========================================================
// NORMALIZE PHOTO
// =========================================================

function normalizePhoto(photo) {

  photo.fit =
    photo.fit === "cover"
      ? "cover"
      : "contain";


  photo.zoom =
    clamp(
      numberOr(
        photo.zoom,
        1
      ),
      1,
      2.5
    );


  photo.positionX =
    clamp(
      numberOr(
        photo.positionX,
        50
      ),
      0,
      100
    );


  photo.positionY =
    clamp(
      numberOr(
        photo.positionY,
        50
      ),
      0,
      100
    );


  photo.rotation =
    normalizeRotation(
      numberOr(
        photo.rotation,
        0
      )
    );


  if (
    !LAYOUTS[
      photo.pageLayout
    ]
  ) {

    photo.pageLayout =
      "single";

  }

}



// =========================================================
// NORMALIZE COVER
// =========================================================

function normalizeCover() {

  state.cover.fit =
    state.cover.fit ===
    "contain"
      ? "contain"
      : "cover";


  state.cover.zoom =
    clamp(
      numberOr(
        state.cover.zoom,
        1
      ),
      1,
      2.5
    );


  state.cover.positionX =
    clamp(
      numberOr(
        state.cover.positionX,
        50
      ),
      0,
      100
    );


  state.cover.positionY =
    clamp(
      numberOr(
        state.cover.positionY,
        50
      ),
      0,
      100
    );


  state.cover.rotation =
    normalizeRotation(
      numberOr(
        state.cover.rotation,
        0
      )
    );

}



// =========================================================
// ORIGINAL IMAGE URL MANAGEMENT
// =========================================================

function getRuntimePhotoUrl(
  photo
) {

  if (
    photo.runtimeUrl
  ) {

    return photo.runtimeUrl;

  }


  photo.runtimeUrl =
    URL.createObjectURL(
      photo.file
    );


  runtimeUrls.add(
    photo.runtimeUrl
  );


  return photo.runtimeUrl;

}



function releasePhotoRuntimeUrl(
  photo
) {

  if (
    !photo ||
    !photo.runtimeUrl
  ) {

    return;

  }


  URL.revokeObjectURL(
    photo.runtimeUrl
  );


  runtimeUrls.delete(
    photo.runtimeUrl
  );


  photo.runtimeUrl =
    "";

}



function releaseAllRuntimeUrls() {

  state.photos.forEach(
    function(photo) {

      releasePhotoRuntimeUrl(
        photo
      );

    }
  );


  runtimeUrls.forEach(
    function(url) {

      try {

        URL.revokeObjectURL(
          url
        );

      }

      catch (error) {

        // Ignore cleanup errors.

      }

    }
  );


  runtimeUrls.clear();

}



// =========================================================
// THUMBNAIL CLEANUP
// =========================================================

function releaseAllThumbnailUrls() {

  state.photos.forEach(
    function(photo) {

      if (
        photo.thumbUrl
      ) {

        try {

          URL.revokeObjectURL(
            photo.thumbUrl
          );

        }

        catch (error) {

          // Ignore.

        }

        photo.thumbUrl =
          "";

      }

    }
  );

}



// =========================================================
// THUMBNAIL GENERATION
// =========================================================

async function generateMissingThumbnailsSequentially() {

  if (
    thumbnailGenerationRunning
  ) {

    return;

  }


  thumbnailGenerationRunning =
    true;


  try {

    for (
      const photo
      of state.photos
    ) {

      if (
        photo.thumbUrl
      ) {

        continue;

      }


      try {

        photo.thumbUrl =
          await createSmallThumbnail(
            photo.file
          );

      }

      catch (error) {

        console.warn(
          "Thumbnail failed:",
          photo.fileName,
          error
        );

      }


      updateSingleEditorThumbnail(
        photo.id
      );


      // Give Safari a chance to free
      // image memory between photos.
      await wait(
        60
      );

    }

  }

  finally {

    thumbnailGenerationRunning =
      false;

  }

}



// =========================================================
// CREATE SMALL THUMBNAIL
// =========================================================

function createSmallThumbnail(
  blob
) {

  return new Promise(
    function(resolve, reject) {

      const temporaryUrl =
        URL.createObjectURL(
          blob
        );


      const image =
        new Image();


      image.onload =
        function() {

          try {

            const maximum =
              320;


            const scale =
              Math.min(
                1,
                maximum /
                Math.max(
                  image.naturalWidth,
                  image.naturalHeight
                )
              );


            const width =
              Math.max(
                1,
                Math.round(
                  image.naturalWidth *
                  scale
                )
              );


            const height =
              Math.max(
                1,
                Math.round(
                  image.naturalHeight *
                  scale
                )
              );


            const canvas =
              document.createElement(
                "canvas"
              );


            canvas.width =
              width;


            canvas.height =
              height;


            const context =
              canvas.getContext(
                "2d",
                {
                  alpha: false
                }
              );


            context.drawImage(
              image,
              0,
              0,
              width,
              height
            );


            canvas.toBlob(
              function(thumbnailBlob) {

                URL.revokeObjectURL(
                  temporaryUrl
                );


                image.src =
                  "";


                canvas.width =
                  1;


                canvas.height =
                  1;


                if (
                  !thumbnailBlob
                ) {

                  reject(
                    new Error(
                      "Thumbnail creation failed."
                    )
                  );

                  return;

                }


                resolve(
                  URL.createObjectURL(
                    thumbnailBlob
                  )
                );

              },
              "image/jpeg",
              0.72
            );

          }

          catch (error) {

            URL.revokeObjectURL(
              temporaryUrl
            );

            reject(
              error
            );

          }

        };


      image.onerror =
        function() {

          URL.revokeObjectURL(
            temporaryUrl
          );

          reject(
            new Error(
              "Image could not load."
            )
          );

        };


      image.src =
        temporaryUrl;

    }
  );

}



// =========================================================
// UPDATE ONE THUMBNAIL
// =========================================================

function updateSingleEditorThumbnail(
  photoId
) {

  const photo =
    state.photos.find(
      function(item) {

        return (
          item.id ===
          photoId
        );

      }
    );


  if (
    !photo ||
    !photo.thumbUrl
  ) {

    return;

  }


  const card =
    elements.photoEditorList
      .querySelector(
        '[data-id="' +
        photoId +
        '"]'
      );


  if (!card) {

    return;

  }


  const image =
    card.querySelector(
      ".editor-thumb"
    );


  if (!image) {

    return;

  }


  image.src =
    photo.thumbUrl;


  applyPhotoStyle(
    image,
    photo
  );

}



// =========================================================
// WAIT
// =========================================================

function wait(ms) {

  return new Promise(
    function(resolve) {

      setTimeout(
        resolve,
        ms
      );

    }
  );

}



// =========================================================
// ADD PHOTOS
// =========================================================

function openPhotoPicker() {

  elements.photoPicker.click();

}



elements.addPhotosBtn?.addEventListener(
  "click",
  openPhotoPicker
);


elements.emptyAddBtn?.addEventListener(
  "click",
  openPhotoPicker
);



elements.photoPicker?.addEventListener(
  "change",
  async function(event) {

    const files =
      Array.from(
        event.target.files
      ).filter(
        function(file) {

          return file.type.startsWith(
            "image/"
          );

        }
      );


    if (
      files.length === 0
    ) {

      return;

    }


    setSaveStatus(
      "Adding photos...",
      "saving"
    );


    for (
      const file
      of files
    ) {

      const dimensions =
        await getBlobDimensions(
          file
        );


      const photo = {

        id:
          createID(),

        file:
          file,

        fileName:
          file.name,

        width:
          dimensions.width,

        height:
          dimensions.height,

        date:
          "",

        location:
          "",

        description:
          "",

        fit:
          "contain",

        zoom:
          1,

        positionX:
          50,

        positionY:
          50,

        rotation:
          0,

        pageLayout:
          "single",

        thumbUrl:
          "",

        runtimeUrl:
          ""

      };


      normalizePhoto(
        photo
      );


      state.photos.push(
        photo
      );

    }


    event.target.value =
      "";


    ensureCoverPhoto();


    renderEditorShell();


    renderCurrentPreviewPage();


    await saveProject();


    setTimeout(
      generateMissingThumbnailsSequentially,
      200
    );

  }
);



// =========================================================
// READ DIMENSIONS
// =========================================================

function getBlobDimensions(
  blob
) {

  return new Promise(
    function(resolve) {

      const url =
        URL.createObjectURL(
          blob
        );


      const image =
        new Image();


      image.onload =
        function() {

          resolve({

            width:
              image.naturalWidth,

            height:
              image.naturalHeight

          });


          image.src =
            "";


          URL.revokeObjectURL(
            url
          );

        };


      image.onerror =
        function() {

          resolve({

            width: 0,

            height: 0

          });


          URL.revokeObjectURL(
            url
          );

        };


      image.src =
        url;

    }
  );

}



// =========================================================
// SETTINGS
// =========================================================

elements.bookTitle?.addEventListener(
  "input",
  function(event) {

    state.bookTitle =
      event.target.value.trim() ||
      "Memory Book";

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.themeSelect?.addEventListener(
  "change",
  function(event) {

    state.theme =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.showPageNumbers?.addEventListener(
  "change",
  function(event) {

    state.showPageNumbers =
      event.target.value ===
      "yes";

    renderCurrentPreviewPage();

    scheduleSave();

  }
);



// =========================================================
// COVER SETTINGS
// =========================================================

elements.coverEnabled?.addEventListener(
  "change",
  function(event) {

    state.cover.enabled =
      event.target.checked;

    currentPreviewIndex =
      0;

    updateCoverVisibility();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverTitle?.addEventListener(
  "input",
  function(event) {

    state.cover.title =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverSubtitle?.addEventListener(
  "input",
  function(event) {

    state.cover.subtitle =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverDateRange?.addEventListener(
  "input",
  function(event) {

    state.cover.dateRange =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverPhotoSelect?.addEventListener(
  "change",
  function(event) {

    state.cover.photoId =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverStyle?.addEventListener(
  "change",
  function(event) {

    state.cover.style =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);



// =========================================================
// COVER FRAMING
// =========================================================

elements.coverFit?.addEventListener(
  "change",
  function(event) {

    state.cover.fit =
      event.target.value;

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverZoom?.addEventListener(
  "input",
  function(event) {

    state.cover.zoom =
      Number(
        event.target.value
      ) / 100;

    refreshCoverControls();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverPositionX?.addEventListener(
  "input",
  function(event) {

    state.cover.positionX =
      Number(
        event.target.value
      );

    refreshCoverControls();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.coverPositionY?.addEventListener(
  "input",
  function(event) {

    state.cover.positionY =
      Number(
        event.target.value
      );

    refreshCoverControls();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.rotateCoverBtn?.addEventListener(
  "click",
  function() {

    state.cover.rotation =
      normalizeRotation(
        state.cover.rotation +
        90
      );

    refreshCoverControls();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);


elements.resetCoverFramingBtn?.addEventListener(
  "click",
  function() {

    state.cover.fit =
      "cover";

    state.cover.zoom =
      1;

    state.cover.positionX =
      50;

    state.cover.positionY =
      50;

    state.cover.rotation =
      0;

    refreshCoverControls();

    renderCurrentPreviewPage();

    scheduleSave();

  }
);



// =========================================================
// COVER CONTROLS
// =========================================================

function refreshCoverControls() {

  normalizeCover();


  if (
    elements.coverFit
  ) {

    elements.coverFit.value =
      state.cover.fit;

  }


  if (
    elements.coverZoom
  ) {

    elements.coverZoom.value =
      Math.round(
        state.cover.zoom *
        100
      );

  }


  if (
    elements.coverZoomValue
  ) {

    elements.coverZoomValue.textContent =
      Math.round(
        state.cover.zoom *
        100
      ) +
      "%";

  }


  if (
    elements.coverPositionX
  ) {

    elements.coverPositionX.value =
      state.cover.positionX;

  }


  if (
    elements.coverPositionXValue
  ) {

    elements.coverPositionXValue.textContent =
      Math.round(
        state.cover.positionX
      ) +
      "%";

  }


  if (
    elements.coverPositionY
  ) {

    elements.coverPositionY.value =
      state.cover.positionY;

  }


  if (
    elements.coverPositionYValue
  ) {

    elements.coverPositionYValue.textContent =
      Math.round(
        state.cover.positionY
      ) +
      "%";

  }


  if (
    elements.coverRotationValue
  ) {

    elements.coverRotationValue.textContent =
      normalizeRotation(
        state.cover.rotation
      ) +
      "°";

  }

}



// =========================================================
// COVER SELECTION
// =========================================================

function ensureCoverPhoto() {

  if (
    state.photos.length === 0
  ) {

    state.cover.photoId =
      "";

    return;

  }


  const exists =
    state.photos.some(
      function(photo) {

        return (
          photo.id ===
          state.cover.photoId
        );

      }
    );


  if (!exists) {

    state.cover.photoId =
      state.photos[0].id;

  }

}



function getCoverPhoto() {

  if (
    state.photos.length === 0
  ) {

    return null;

  }


  return (
    state.photos.find(
      function(photo) {

        return (
          photo.id ===
          state.cover.photoId
        );

      }
    ) ||
    state.photos[0]
  );

}



function renderCoverOptions() {

  if (
    !elements.coverPhotoSelect
  ) {

    return;

  }


  elements.coverPhotoSelect.innerHTML =
    "";


  if (
    state.photos.length === 0
  ) {

    const option =
      document.createElement(
        "option"
      );

    option.value =
      "";

    option.textContent =
      "Upload photos first";

    elements.coverPhotoSelect.appendChild(
      option
    );

    elements.coverPhotoSelect.disabled =
      true;

    return;

  }


  elements.coverPhotoSelect.disabled =
    false;


  state.photos.forEach(
    function(photo, index) {

      const option =
        document.createElement(
          "option"
        );

      option.value =
        photo.id;

      option.textContent =
        "Photo " +
        (index + 1) +
        " — " +
        photo.fileName;

      elements.coverPhotoSelect.appendChild(
        option
      );

    }
  );


  elements.coverPhotoSelect.value =
    state.cover.photoId;

}



function updateCoverVisibility() {

  elements.coverSettingsFields?.classList.toggle(
    "cover-settings-disabled",
    !state.cover.enabled
  );

}



// =========================================================
// SYNC MAIN CONTROLS
// =========================================================

function syncControls() {

  normalizeCover();


  if (
    elements.bookTitle
  ) {

    elements.bookTitle.value =
      state.bookTitle;

  }


  if (
    elements.themeSelect
  ) {

    elements.themeSelect.value =
      state.theme;

  }


  if (
    elements.showPageNumbers
  ) {

    elements.showPageNumbers.value =
      state.showPageNumbers
        ? "yes"
        : "no";

  }


  if (
    elements.coverEnabled
  ) {

    elements.coverEnabled.checked =
      state.cover.enabled;

  }


  if (
    elements.coverTitle
  ) {

    elements.coverTitle.value =
      state.cover.title;

  }


  if (
    elements.coverSubtitle
  ) {

    elements.coverSubtitle.value =
      state.cover.subtitle;

  }


  if (
    elements.coverDateRange
  ) {

    elements.coverDateRange.value =
      state.cover.dateRange;

  }


  if (
    elements.coverStyle
  ) {

    elements.coverStyle.value =
      state.cover.style;

  }


  refreshCoverControls();

  renderCoverOptions();

  updateCoverVisibility();

}



// =========================================================
// PAGE GROUPS
// =========================================================

function buildPageGroups() {

  const groups =
    [];

  let index =
    0;

  let pageNumber =
    1;


  while (
    index <
    state.photos.length
  ) {

    const leader =
      state.photos[index];


    normalizePhoto(
      leader
    );


    const layout =
      LAYOUTS[
        leader.pageLayout
      ]
        ? leader.pageLayout
        : "single";


    const requestedCount =
      LAYOUTS[
        layout
      ].count;


    const availableCount =
      Math.min(
        requestedCount,
        state.photos.length -
        index
      );


    groups.push({

      pageNumber:
        pageNumber,

      leaderId:
        leader.id,

      layout:
        layout,

      requestedCount:
        requestedCount,

      incomplete:
        availableCount <
        requestedCount,

      photos:
        state.photos.slice(
          index,
          index +
          availableCount
        )

    });


    index +=
      availableCount;

    pageNumber +=
      1;

  }


  return groups;

}



// =========================================================
// PAGE DATA, NO DOM CREATION
// =========================================================

function buildBookPageData() {

  const pages =
    [];


  if (
    state.cover.enabled &&
    state.photos.length >
    0
  ) {

    pages.push({

      type:
        "cover",

      label:
        "Cover"

    });

  }


  buildPageGroups().forEach(
    function(group) {

      pages.push({

        type:
          "content",

        label:
          "Page " +
          group.pageNumber,

        group:
          group

      });

    }
  );


  return pages;

}



// =========================================================
// ASSIGNMENT MAP
// =========================================================

function getPageAssignmentMap() {

  const map =
    new Map();


  buildPageGroups().forEach(
    function(group) {

      group.photos.forEach(
        function(photo, slotIndex) {

          map.set(
            photo.id,
            {

              page:
                group.pageNumber,

              leader:
                slotIndex === 0,

              slot:
                slotIndex + 1,

              layout:
                group.layout

            }
          );

        }
      );

    }
  );


  return map;

}



// =========================================================
// EDITOR SHELL
// =========================================================

function renderEditorShell() {

  renderCoverOptions();

  renderPhotoEditor();

  updateCoverVisibility();

  refreshCoverControls();


  if (
    elements.photoCount
  ) {

    elements.photoCount.textContent =
      state.photos.length;

  }


  if (
    elements.emptyEditorState
  ) {

    elements.emptyEditorState.hidden =
      state.photos.length >
      0;

  }

}



// =========================================================
// PHOTO EDITOR
// =========================================================

function renderPhotoEditor() {

  if (
    !elements.photoEditorList
  ) {

    return;

  }


  elements.photoEditorList.innerHTML =
    "";


  const assignmentMap =
    getPageAssignmentMap();


  state.photos.forEach(
    function(photo, index) {

      normalizePhoto(
        photo
      );


      const assignment =
        assignmentMap.get(
          photo.id
        );


      const fragment =
        elements.photoEditorTemplate
          .content
          .cloneNode(
            true
          );


      const card =
        fragment.querySelector(
          ".photo-editor-card"
        );


      card.dataset.id =
        photo.id;


      const thumbnail =
        fragment.querySelector(
          ".editor-thumb"
        );


      thumbnail.loading =
        "lazy";


      if (
        photo.thumbUrl
      ) {

        thumbnail.src =
          photo.thumbUrl;

      }

      else {

        thumbnail.removeAttribute(
          "src"
        );

      }


      const name =
        fragment.querySelector(
          ".photo-name"
        );


      name.textContent =
        photo.fileName;


      const dimensions =
        fragment.querySelector(
          ".photo-dimensions"
        );


      dimensions.textContent =
        photo.width &&
        photo.height
          ? (
            photo.width +
            " × " +
            photo.height +
            " px"
          )
          : "Photo";


      const assignmentLabel =
        fragment.querySelector(
          ".page-assignment"
        );


      const layoutControl =
        fragment.querySelector(
          ".layout-control"
        );


      const layoutSelect =
        fragment.querySelector(
          ".photo-page-layout"
        );


      const layoutCount =
        fragment.querySelector(
          ".layout-photo-count"
        );


      const layoutDescription =
        fragment.querySelector(
          ".layout-description"
        );


      if (
        assignment?.leader
      ) {

        assignmentLabel.textContent =
          "Starts page " +
          assignment.page;

        layoutSelect.disabled =
          false;

      }

      else {

        assignmentLabel.textContent =
          "Page " +
          assignment.page +
          " • photo " +
          assignment.slot +
          " of " +
          LAYOUTS[
            assignment.layout
          ].count;


        layoutSelect.disabled =
          true;


        card.classList.add(
          "grouped-photo"
        );


        layoutControl.classList.add(
          "grouped-disabled"
        );

      }


      layoutSelect.value =
        photo.pageLayout;


      function refreshLayoutInfo() {

        const info =
          LAYOUTS[
            layoutSelect.value
          ];


        layoutCount.textContent =
          info.count +
          (
            info.count === 1
              ? " photo"
              : " photos"
          );


        layoutDescription.textContent =
          info.description;

      }


      refreshLayoutInfo();


      const dateInput =
        fragment.querySelector(
          ".photo-date"
        );


      dateInput.value =
        photo.date;


      dateInput.addEventListener(
        "input",
        function(event) {

          photo.date =
            event.target.value;

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      const locationInput =
        fragment.querySelector(
          ".photo-location"
        );


      locationInput.value =
        photo.location;


      locationInput.addEventListener(
        "input",
        function(event) {

          photo.location =
            event.target.value;

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      const descriptionInput =
        fragment.querySelector(
          ".photo-description"
        );


      descriptionInput.value =
        photo.description;


      descriptionInput.addEventListener(
        "input",
        function(event) {

          photo.description =
            event.target.value;

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      const fitSelect =
        fragment.querySelector(
          ".photo-fit"
        );


      fitSelect.value =
        photo.fit;


      const zoomInput =
        fragment.querySelector(
          ".photo-zoom"
        );


      const zoomValue =
        fragment.querySelector(
          ".zoom-value"
        );


      const xInput =
        fragment.querySelector(
          ".photo-position-x"
        );


      const yInput =
        fragment.querySelector(
          ".photo-position-y"
        );


      const xValue =
        fragment.querySelector(
          ".position-x-value"
        );


      const yValue =
        fragment.querySelector(
          ".position-y-value"
        );


      const rotationValue =
        fragment.querySelector(
          ".rotation-value"
        );


      function refreshFramingControls() {

        zoomInput.value =
          Math.round(
            photo.zoom *
            100
          );


        zoomValue.textContent =
          Math.round(
            photo.zoom *
            100
          ) +
          "%";


        xInput.value =
          photo.positionX;


        yInput.value =
          photo.positionY;


        xValue.textContent =
          Math.round(
            photo.positionX
          ) +
          "%";


        yValue.textContent =
          Math.round(
            photo.positionY
          ) +
          "%";


        rotationValue.textContent =
          photo.rotation +
          "°";


        if (
          thumbnail.src
        ) {

          applyPhotoStyle(
            thumbnail,
            photo
          );

        }

      }


      refreshFramingControls();


      fitSelect.addEventListener(
        "change",
        function(event) {

          photo.fit =
            event.target.value;

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      zoomInput.addEventListener(
        "input",
        function(event) {

          photo.zoom =
            Number(
              event.target.value
            ) / 100;

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      xInput.addEventListener(
        "input",
        function(event) {

          photo.positionX =
            Number(
              event.target.value
            );

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      yInput.addEventListener(
        "input",
        function(event) {

          photo.positionY =
            Number(
              event.target.value
            );

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      function nudge(
        dx,
        dy
      ) {

        photo.positionX =
          clamp(
            photo.positionX +
            dx,
            0,
            100
          );

        photo.positionY =
          clamp(
            photo.positionY +
            dy,
            0,
            100
          );

        refreshFramingControls();

        renderCurrentPreviewPage();

        scheduleSave();

      }


      fragment.querySelector(
        ".position-left"
      ).addEventListener(
        "click",
        function() {

          nudge(
            -5,
            0
          );

        }
      );


      fragment.querySelector(
        ".position-right"
      ).addEventListener(
        "click",
        function() {

          nudge(
            5,
            0
          );

        }
      );


      fragment.querySelector(
        ".position-up"
      ).addEventListener(
        "click",
        function() {

          nudge(
            0,
            -5
          );

        }
      );


      fragment.querySelector(
        ".position-down"
      ).addEventListener(
        "click",
        function() {

          nudge(
            0,
            5
          );

        }
      );


      fragment.querySelector(
        ".rotate-photo"
      ).addEventListener(
        "click",
        function() {

          photo.rotation =
            normalizeRotation(
              photo.rotation +
              90
            );

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      fragment.querySelector(
        ".reset-framing"
      ).addEventListener(
        "click",
        function() {

          photo.zoom =
            1;

          photo.positionX =
            50;

          photo.positionY =
            50;

          photo.rotation =
            0;

          refreshFramingControls();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      layoutSelect.addEventListener(
        "change",
        function(event) {

          photo.pageLayout =
            event.target.value;

          currentPreviewIndex =
            0;

          renderEditorShell();

          renderCurrentPreviewPage();

          scheduleSave();

        }
      );


      const moveUp =
        fragment.querySelector(
          ".move-up"
        );


      const moveDown =
        fragment.querySelector(
          ".move-down"
        );


      moveUp.disabled =
        index === 0;


      moveDown.disabled =
        index ===
        state.photos.length -
        1;


      moveUp.addEventListener(
        "click",
        function() {

          movePhoto(
            index,
            index - 1
          );

        }
      );


      moveDown.addEventListener(
        "click",
        function() {

          movePhoto(
            index,
            index + 1
          );

        }
      );


      fragment.querySelector(
        ".remove-photo"
      ).addEventListener(
        "click",
        function() {

          removePhoto(
            photo.id
          );

        }
      );


      card.addEventListener(
        "dragstart",
        function(event) {

          draggedPhotoId =
            photo.id;

          card.classList.add(
            "dragging"
          );

          event.dataTransfer?.setData(
            "text/plain",
            photo.id
          );

        }
      );


      card.addEventListener(
        "dragend",
        function() {

          draggedPhotoId =
            null;

          clearDragClasses();

        }
      );


      card.addEventListener(
        "dragover",
        function(event) {

          event.preventDefault();

          card.classList.add(
            "drag-over"
          );

        }
      );


      card.addEventListener(
        "dragleave",
        function() {

          card.classList.remove(
            "drag-over"
          );

        }
      );


      card.addEventListener(
        "drop",
        function(event) {

          event.preventDefault();

          card.classList.remove(
            "drag-over"
          );

          if (
            draggedPhotoId &&
            draggedPhotoId !==
            photo.id
          ) {

            movePhotoById(
              draggedPhotoId,
              photo.id
            );

          }

        }
      );


      elements.photoEditorList.appendChild(
        fragment
      );

    }
  );

}



// =========================================================
// IMAGE STYLE
// =========================================================

function applyPhotoStyle(
  image,
  photo
) {

  if (
    !image ||
    !photo
  ) {

    return;

  }


  image.style.objectFit =
    photo.fit;


  image.style.objectPosition =
    photo.positionX +
    "% " +
    photo.positionY +
    "%";


  image.style.transform =
    "scale(" +
    photo.zoom +
    ") rotate(" +
    photo.rotation +
    "deg)";

}



function applyCoverStyle(
  image
) {

  if (!image) {

    return;

  }


  normalizeCover();


  image.style.objectFit =
    state.cover.fit;


  image.style.objectPosition =
    state.cover.positionX +
    "% " +
    state.cover.positionY +
    "%";


  image.style.transform =
    "scale(" +
    state.cover.zoom +
    ") rotate(" +
    state.cover.rotation +
    "deg)";

}



// =========================================================
// NORMAL PREVIEW - ONE PAGE ONLY
// =========================================================

function renderCurrentPreviewPage() {

  if (
    !elements.bookPreview
  ) {

    return;

  }


  elements.bookPreview.innerHTML =
    "";


  releaseAllRuntimeUrls();


  const pages =
    buildBookPageData();


  if (
    pages.length === 0
  ) {

    elements.bookPreview.innerHTML = `

      <div class="welcome-card no-print">

        <div>

          <div
            style="
              color:#b58a43;
              font-size:38px;
            "
          >
            ✦
          </div>

          <h2>
            Your luxury album will appear here
          </h2>

          <p>
            Upload your photographs and begin building your book.
          </p>

        </div>

      </div>

    `;


    if (
      elements.pageCountDisplay
    ) {

      elements.pageCountDisplay.textContent =
        "0 pages";

    }


    return;

  }


  currentPreviewIndex =
    clamp(
      currentPreviewIndex,
      0,
      pages.length -
      1
    );


  const data =
    pages[
      currentPreviewIndex
    ];


  const page =
    data.type ===
    "cover"
      ? createCoverPage()
      : createContentPage(
          data.group
        );


  elements.bookPreview.appendChild(
    page
  );


  elements.bookPreview.appendChild(
    createPreviewNavigation(
      pages
    )
  );


  if (
    elements.pageCountDisplay
  ) {

    elements.pageCountDisplay.textContent =
      (
        currentPreviewIndex +
        1
      ) +
      " / " +
      pages.length +
      " pages";

  }

}



// =========================================================
// PREVIEW NAVIGATION
// =========================================================

function createPreviewNavigation(
  pages
) {

  const wrapper =
    document.createElement(
      "div"
    );


  wrapper.className =
    "no-print";


  wrapper.style.display =
    "flex";


  wrapper.style.justifyContent =
    "center";


  wrapper.style.alignItems =
    "center";


  wrapper.style.gap =
    "10px";


  wrapper.style.marginTop =
    "10px";


  const previous =
    document.createElement(
      "button"
    );


  previous.type =
    "button";


  previous.className =
    "button button-secondary";


  previous.textContent =
    "← Previous";


  previous.disabled =
    currentPreviewIndex ===
    0;


  previous.addEventListener(
    "click",
    function() {

      currentPreviewIndex -=
        1;

      renderCurrentPreviewPage();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    }
  );


  const label =
    document.createElement(
      "span"
    );


  label.style.fontSize =
    "11px";


  label.style.fontWeight =
    "700";


  label.style.color =
    "#76551f";


  label.textContent =
    pages[
      currentPreviewIndex
    ].label +
    " • " +
    (
      currentPreviewIndex +
      1
    ) +
    " of " +
    pages.length;


  const next =
    document.createElement(
      "button"
    );


  next.type =
    "button";


  next.className =
    "button button-secondary";


  next.textContent =
    "Next →";


  next.disabled =
    currentPreviewIndex ===
    pages.length -
    1;


  next.addEventListener(
    "click",
    function() {

      currentPreviewIndex +=
        1;

      renderCurrentPreviewPage();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    }
  );


  wrapper.appendChild(
    previous
  );


  wrapper.appendChild(
    label
  );


  wrapper.appendChild(
    next
  );


  return wrapper;

}



// =========================================================
// CONTENT PAGE
// =========================================================

function createContentPage(
  group
) {

  const page =
    document.createElement(
      "article"
    );


  page.className =
    "a4-page theme-" +
    state.theme;


  if (
    group.layout ===
    "full"
  ) {

    createFullPhotoPage(
      page,
      group.photos[0],
      group.pageNumber
    );

    return page;

  }


  page.innerHTML = `

    <div class="multi-page-inner">

      <header class="page-kicker">

        <div class="book-title">
          ${escapeHTML(
            state.bookTitle
          )}
        </div>

        <div class="page-number">
          ${
            state.showPageNumbers
              ? String(
                  group.pageNumber
                ).padStart(
                  2,
                  "0"
                )
              : ""
          }
        </div>

      </header>

      <div class="page-layout-container"></div>

    </div>

  `;


  const container =
    page.querySelector(
      ".page-layout-container"
    );


  const appendCells =
    function(className) {

      container.className =
        "page-layout-container " +
        className;


      group.photos.forEach(
        function(photo) {

          container.appendChild(
            createPhotoCell(
              photo
            )
          );

        }
      );

    };


  if (
    group.layout ===
    "single"
  ) {

    appendCells(
      "single-layout"
    );

  }


  else if (
    group.layout ===
    "two-horizontal"
  ) {

    appendCells(
      "two-horizontal-layout"
    );

  }


  else if (
    group.layout ===
    "two-vertical"
  ) {

    appendCells(
      "two-vertical-layout"
    );

  }


  else if (
    group.layout ===
    "three-featured"
  ) {

    appendCells(
      "three-featured-layout"
    );

  }


  else if (
    group.layout ===
    "four-grid"
  ) {

    appendCells(
      "four-grid-layout"
    );

  }


  else if (
    group.layout ===
    "scrapbook"
  ) {

    container.className =
      "page-layout-container scrapbook-layout";


    group.photos.forEach(
      function(photo) {

        const card =
          document.createElement(
            "div"
          );


        card.className =
          "scrapbook-card";


        const cell =
          createPhotoCell(
            photo
          );


        while (
          cell.firstChild
        ) {

          card.appendChild(
            cell.firstChild
          );

        }


        container.appendChild(
          card
        );

      }
    );

  }


  return page;

}



// =========================================================
// PHOTO CELL
// =========================================================

function createPhotoCell(
  photo
) {

  normalizePhoto(
    photo
  );


  const cell =
    document.createElement(
      "div"
    );


  cell.className =
    "layout-cell";


  const date =
    photo.date
      ? formatDate(
          photo.date
        )
      : "";


  const location =
    photo.location ||
    "";


  cell.innerHTML = `

    <div class="layout-photo-frame">

      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          alt="${escapeHTML(
            photo.fileName
          )}"
        >

      </div>

    </div>

    <div class="cell-caption">

      <div class="cell-date-location">

        ${escapeHTML(
          date
        )}

        ${
          date &&
          location
            ? " • "
            : ""
        }

        ${escapeHTML(
          location
        )}

      </div>

      <div class="cell-description">
        ${escapeHTML(
          photo.description
        )}
      </div>

    </div>

  `;


  const image =
    cell.querySelector(
      ".layout-photo"
    );


  image.src =
    getRuntimePhotoUrl(
      photo
    );


  applyPhotoStyle(
    image,
    photo
  );


  return cell;

}



// =========================================================
// FULL PHOTO PAGE
// =========================================================

function createFullPhotoPage(
  page,
  photo,
  pageNumber
) {

  const date =
    photo.date
      ? formatDate(
          photo.date
        )
      : "";


  page.innerHTML = `

    <div class="full-photo-layout">

      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          alt="${escapeHTML(
            photo.fileName
          )}"
        >

      </div>

      <div class="full-photo-overlay">

        <div class="full-photo-meta">

          ${escapeHTML(
            date
          )}

          ${
            date &&
            photo.location
              ? " • "
              : ""
          }

          ${escapeHTML(
            photo.location
          )}

        </div>

        <div class="full-photo-description">
          ${escapeHTML(
            photo.description
          )}
        </div>

      </div>

    </div>

    ${
      state.showPageNumbers
        ? `
          <div
            style="
              position:absolute;
              right:14mm;
              top:13mm;
              z-index:25;
              color:var(--page-border);
              font-size:2.7mm;
              font-weight:700;
              letter-spacing:.15em;
            "
          >
            ${String(
              pageNumber
            ).padStart(
              2,
              "0"
            )}
          </div>
        `
        : ""
    }

  `;


  const image =
    page.querySelector(
      ".layout-photo"
    );


  image.src =
    getRuntimePhotoUrl(
      photo
    );


  applyPhotoStyle(
    image,
    photo
  );

}



// =========================================================
// COVER
// =========================================================

function createCoverPage() {

  const page =
    document.createElement(
      "article"
    );


  page.className =
    "a4-page cover-page theme-" +
    state.theme;


  const photo =
    getCoverPhoto();


  if (!photo) {

    return page;

  }


  const photoUrl =
    getRuntimePhotoUrl(
      photo
    );


  const title =
    escapeHTML(
      state.cover.title ||
      state.bookTitle ||
      "Memory Book"
    );


  const subtitle =
    escapeHTML(
      state.cover.subtitle
    );


  const date =
    escapeHTML(
      state.cover.dateRange
    );


  if (
    state.cover.style ===
    "minimal"
  ) {

    page.innerHTML = `

      <div class="cover-minimal-inner">

        <div class="cover-minimal-top">

          <div class="cover-minimal-title">
            ${title}
          </div>

          <div class="cover-minimal-subtitle">
            ${subtitle}
          </div>

        </div>

        <div class="cover-minimal-photo">

          <img
            class="cover-photo"
            src="${photoUrl}"
            alt="Cover photograph"
          >

        </div>

        <div class="cover-minimal-date">
          ${date}
        </div>

      </div>

    `;

  }


  else if (
    state.cover.style ===
    "full"
  ) {

    page.innerHTML = `

      <div class="cover-full-background">

        <img
          class="cover-photo"
          src="${photoUrl}"
          alt="Cover photograph"
        >

      </div>

      <div class="cover-full-content">

        <div class="cover-full-title">
          ${title}
        </div>

        <div class="cover-full-subtitle">
          ${subtitle}
        </div>

        <div class="cover-full-date">
          ${date}
        </div>

      </div>

    `;

  }


  else {

    page.innerHTML = `

      <div class="cover-editorial-inner">

        <div class="cover-editorial-photo">

          <img
            class="cover-photo"
            src="${photoUrl}"
            alt="Cover photograph"
          >

        </div>

        <div class="cover-editorial-text">

          <h1 class="cover-main-title">
            ${title}
          </h1>

          <div class="cover-subtitle">
            ${subtitle}
          </div>

          <div class="cover-date">
            ${date}
          </div>

        </div>

      </div>

    `;

  }


  applyCoverStyle(
    page.querySelector(
      ".cover-photo"
    )
  );


  return page;

}



// =========================================================
// MOVE / DELETE
// =========================================================

function movePhoto(
  oldIndex,
  newIndex
) {

  if (
    newIndex < 0 ||
    newIndex >=
    state.photos.length ||
    oldIndex === newIndex
  ) {

    return;

  }


  const photo =
    state.photos.splice(
      oldIndex,
      1
    )[0];


  state.photos.splice(
    newIndex,
    0,
    photo
  );


  currentPreviewIndex =
    0;


  renderEditorShell();

  renderCurrentPreviewPage();

  scheduleSave();

}



function movePhotoById(
  draggedId,
  targetId
) {

  const oldIndex =
    state.photos.findIndex(
      function(photo) {

        return (
          photo.id ===
          draggedId
        );

      }
    );


  const newIndex =
    state.photos.findIndex(
      function(photo) {

        return (
          photo.id ===
          targetId
        );

      }
    );


  if (
    oldIndex === -1 ||
    newIndex === -1
  ) {

    return;

  }


  movePhoto(
    oldIndex,
    newIndex
  );

}



function removePhoto(
  id
) {

  const index =
    state.photos.findIndex(
      function(photo) {

        return (
          photo.id ===
          id
        );

      }
    );


  if (
    index === -1
  ) {

    return;

  }


  if (
    !confirm(
      "Remove this photo from the album?"
    )
  ) {

    return;

  }


  const removed =
    state.photos.splice(
      index,
      1
    )[0];


  releasePhotoRuntimeUrl(
    removed
  );


  if (
    removed.thumbUrl
  ) {

    URL.revokeObjectURL(
      removed.thumbUrl
    );

  }


  ensureCoverPhoto();


  currentPreviewIndex =
    0;


  renderEditorShell();

  renderCurrentPreviewPage();

  scheduleSave();

}



function clearDragClasses() {

  document
    .querySelectorAll(
      ".photo-editor-card"
    )
    .forEach(
      function(card) {

        card.classList.remove(
          "dragging",
          "drag-over"
        );

      }
    );

}



// =========================================================
// FINAL PREVIEW
// =========================================================

elements.previewBookBtn?.addEventListener(
  "click",
  function() {

    if (
      state.photos.length === 0
    ) {

      alert(
        "Add at least one photo first."
      );

      return;

    }


    openFinalPreview();

  }
);



function openFinalPreview() {

  // Clear regular preview first.
  elements.bookPreview.innerHTML =
    "";


  releaseAllRuntimeUrls();


  finalPreviewPages =
    buildBookPageData();


  finalPreviewIndex =
    0;


  elements.finalBookTitle.textContent =
    state.cover.title ||
    state.bookTitle;


  elements.finalPhotoCount.textContent =
    state.photos.length +
    (
      state.photos.length === 1
        ? " photo"
        : " photos"
    );


  elements.finalPageCount.textContent =
    finalPreviewPages.length +
    (
      finalPreviewPages.length === 1
        ? " page"
        : " pages"
    );


  elements.finalPreview.classList.add(
    "open"
  );


  elements.finalPreview.setAttribute(
    "aria-hidden",
    "false"
  );


  document.body.classList.add(
    "final-preview-open"
  );


  renderFinalThumbnails();

  renderFinalCurrentPage();

}



function closeFinalPreview() {

  elements.finalPageContainer.innerHTML =
    "";


  releaseAllRuntimeUrls();


  elements.finalPreview.classList.remove(
    "open"
  );


  elements.finalPreview.setAttribute(
    "aria-hidden",
    "true"
  );


  document.body.classList.remove(
    "final-preview-open"
  );


  renderCurrentPreviewPage();

}



elements.closePreviewBtn?.addEventListener(
  "click",
  closeFinalPreview
);



// =========================================================
// FINAL THUMBNAILS
// =========================================================

function renderFinalThumbnails() {

  if (
    !elements.finalThumbnails
  ) {

    return;

  }


  elements.finalThumbnails.innerHTML =
    "";


  finalPreviewPages.forEach(
    function(pageData, index) {

      const button =
        document.createElement(
          "button"
        );


      button.type =
        "button";


      button.className =
        "final-thumbnail-button";


      if (
        index ===
        finalPreviewIndex
      ) {

        button.classList.add(
          "active"
        );

      }


      const preview =
        document.createElement(
          "div"
        );


      preview.className =
        "final-thumbnail-preview";


      let representativePhoto =
        null;


      if (
        pageData.type ===
        "cover"
      ) {

        representativePhoto =
          getCoverPhoto();

      }

      else {

        representativePhoto =
          pageData.group.photos[0];

      }


      if (
        representativePhoto?.thumbUrl
      ) {

        const image =
          document.createElement(
            "img"
          );


        image.src =
          representativePhoto.thumbUrl;


        preview.appendChild(
          image
        );

      }


      const label =
        document.createElement(
          "span"
        );


      label.className =
        "final-thumbnail-label";


      label.textContent =
        pageData.label;


      button.appendChild(
        preview
      );


      button.appendChild(
        label
      );


      button.addEventListener(
        "click",
        function() {

          finalPreviewIndex =
            index;

          renderFinalCurrentPage();

          updateFinalThumbnailSelection();

        }
      );


      elements.finalThumbnails.appendChild(
        button
      );

    }
  );

}



// =========================================================
// FINAL CURRENT PAGE
// =========================================================

function renderFinalCurrentPage() {

  elements.finalPageContainer.innerHTML =
    "";


  releaseAllRuntimeUrls();


  if (
    finalPreviewPages.length ===
    0
  ) {

    return;

  }


  finalPreviewIndex =
    clamp(
      finalPreviewIndex,
      0,
      finalPreviewPages.length -
      1
    );


  const data =
    finalPreviewPages[
      finalPreviewIndex
    ];


  const page =
    data.type ===
    "cover"
      ? createCoverPage()
      : createContentPage(
          data.group
        );


  elements.finalPageContainer.appendChild(
    page
  );


  elements.finalCurrentPageLabel.textContent =
    data.label +
    " • " +
    (
      finalPreviewIndex +
      1
    ) +
    " of " +
    finalPreviewPages.length;


  elements.previousPageBtn.disabled =
    finalPreviewIndex ===
    0;


  elements.nextPageBtn.disabled =
    finalPreviewIndex ===
    finalPreviewPages.length -
    1;


  updateFinalThumbnailSelection();

}



function updateFinalThumbnailSelection() {

  elements.finalThumbnails
    ?.querySelectorAll(
      ".final-thumbnail-button"
    )
    .forEach(
      function(button, index) {

        button.classList.toggle(
          "active",
          index ===
          finalPreviewIndex
        );

      }
    );

}



elements.previousPageBtn?.addEventListener(
  "click",
  function() {

    if (
      finalPreviewIndex >
      0
    ) {

      finalPreviewIndex -=
        1;

      renderFinalCurrentPage();

    }

  }
);



elements.nextPageBtn?.addEventListener(
  "click",
  function() {

    if (
      finalPreviewIndex <
      finalPreviewPages.length -
      1
    ) {

      finalPreviewIndex +=
        1;

      renderFinalCurrentPage();

    }

  }
);



// =========================================================
// BACKUP
// =========================================================

elements.backupBtn?.addEventListener(
  "click",
  createAlbumBackup
);


elements.backupBtnSecondary?.addEventListener(
  "click",
  createAlbumBackup
);



async function createAlbumBackup() {

  if (
    state.photos.length ===
    0
  ) {

    alert(
      "There are no photos to back up."
    );

    return;

  }


  try {

    setSaveStatus(
      "Building backup...",
      "saving"
    );


    await saveProject();


    const metadata = {

      format:
        "MemoryBook",

      version:
        BACKUP_VERSION,

      exportedAt:
        new Date().toISOString(),

      bookTitle:
        state.bookTitle,

      theme:
        state.theme,

      showPageNumbers:
        state.showPageNumbers,

      cover: {
        ...state.cover
      },

      photos:
        state.photos.map(
          function(photo) {

            return {

              id:
                photo.id,

              fileName:
                photo.fileName,

              width:
                photo.width,

              height:
                photo.height,

              date:
                photo.date,

              location:
                photo.location,

              description:
                photo.description,

              fit:
                photo.fit,

              zoom:
                photo.zoom,

              positionX:
                photo.positionX,

              positionY:
                photo.positionY,

              rotation:
                photo.rotation,

              pageLayout:
                photo.pageLayout,

              size:
                photo.file.size,

              type:
                photo.file.type ||
                "application/octet-stream"

            };

          }
        )

    };


    const encoder =
      new TextEncoder();


    const magicBytes =
      encoder.encode(
        BACKUP_MAGIC
      );


    const headerBytes =
      encoder.encode(
        JSON.stringify(
          metadata
        )
      );


    const lengthBuffer =
      new ArrayBuffer(
        4
      );


    new DataView(
      lengthBuffer
    ).setUint32(
      0,
      headerBytes.length,
      true
    );


    const parts = [
      magicBytes,
      lengthBuffer,
      headerBytes
    ];


    state.photos.forEach(
      function(photo) {

        parts.push(
          photo.file
        );

      }
    );


    const backupBlob =
      new Blob(
        parts,
        {
          type:
            "application/octet-stream"
        }
      );


    const url =
      URL.createObjectURL(
        backupBlob
      );


    const link =
      document.createElement(
        "a"
      );


    link.href =
      url;


    link.download =
      sanitizeFileName(
        state.bookTitle
      ) +
      ".memorybook";


    document.body.appendChild(
      link
    );


    link.click();


    link.remove();


    setTimeout(
      function() {

        URL.revokeObjectURL(
          url
        );

      },
      3000
    );


    setSaveStatus(
      "Backup created",
      "saved"
    );

  }

  catch (error) {

    console.error(
      "Backup failed:",
      error
    );


    setSaveStatus(
      "Backup failed",
      "error"
    );


    alert(
      "Backup could not be created."
    );

  }

}



// =========================================================
// RESTORE
// =========================================================

function openRestorePicker() {

  elements.restorePicker?.click();

}



elements.restoreBtn?.addEventListener(
  "click",
  openRestorePicker
);


elements.restoreBtnSecondary?.addEventListener(
  "click",
  openRestorePicker
);



elements.restorePicker?.addEventListener(
  "change",
  async function(event) {

    const file =
      event.target.files[0];


    event.target.value =
      "";


    if (!file) {

      return;

    }


    if (
      !confirm(
        "Restore this backup? Your current browser album will be replaced."
      )
    ) {

      return;

    }


    await restoreAlbumBackup(
      file
    );

  }
);



async function restoreAlbumBackup(
  file
) {

  try {

    const encoder =
      new TextEncoder();


    const magicBytes =
      encoder.encode(
        BACKUP_MAGIC
      );


    const prefixLength =
      magicBytes.length +
      4;


    const prefix =
      await file
        .slice(
          0,
          prefixLength
        )
        .arrayBuffer();


    const prefixBytes =
      new Uint8Array(
        prefix,
        0,
        magicBytes.length
      );


    for (
      let i = 0;
      i <
      magicBytes.length;
      i++
    ) {

      if (
        prefixBytes[i] !==
        magicBytes[i]
      ) {

        throw new Error(
          "Invalid backup."
        );

      }

    }


    const headerLength =
      new DataView(
        prefix,
        magicBytes.length,
        4
      ).getUint32(
        0,
        true
      );


    const headerStart =
      prefixLength;


    const headerEnd =
      headerStart +
      headerLength;


    const metadata =
      JSON.parse(
        await file
          .slice(
            headerStart,
            headerEnd
          )
          .text()
      );


    let offset =
      headerEnd;


    const restored =
      [];


    for (
      const photoData
      of metadata.photos
    ) {

      const end =
        offset +
        photoData.size;


      const blob =
        file.slice(
          offset,
          end,
          photoData.type
        );


      offset =
        end;


      const photo = {

        id:
          photoData.id ||
          createID(),

        fileName:
          photoData.fileName ||
          "Photo",

        width:
          photoData.width ||
          0,

        height:
          photoData.height ||
          0,

        date:
          photoData.date ||
          "",

        location:
          photoData.location ||
          "",

        description:
          photoData.description ||
          "",

        fit:
          photoData.fit ||
          "contain",

        zoom:
          photoData.zoom ||
          1,

        positionX:
          photoData.positionX ??
          50,

        positionY:
          photoData.positionY ??
          50,

        rotation:
          photoData.rotation ||
          0,

        pageLayout:
          photoData.pageLayout ||
          "single",

        file:
          blob,

        thumbUrl:
          "",

        runtimeUrl:
          ""

      };


      normalizePhoto(
        photo
      );


      restored.push(
        photo
      );

    }


    releaseAllRuntimeUrls();

    releaseAllThumbnailUrls();


    state =
      createDefaultState();


    state.bookTitle =
      metadata.bookTitle ||
      "Our Memory Book";


    state.theme =
      metadata.theme ||
      "classic";


    state.showPageNumbers =
      metadata.showPageNumbers !==
      false;


    state.cover = {
      ...state.cover,
      ...(metadata.cover || {})
    };


    state.photos =
      restored;


    normalizeCover();

    ensureCoverPhoto();

    currentPreviewIndex =
      0;


    syncControls();

    renderEditorShell();

    renderCurrentPreviewPage();


    await saveProject();


    setTimeout(
      generateMissingThumbnailsSequentially,
      250
    );


    alert(
      "Album restored successfully."
    );

  }

  catch (error) {

    console.error(
      error
    );


    alert(
      "That backup file could not be restored."
    );

  }

}



// =========================================================
// PREFLIGHT
// =========================================================

elements.preflightBtn?.addEventListener(
  "click",
  openPreflight
);


elements.finalCheckBtn?.addEventListener(
  "click",
  openPreflight
);


elements.closePreflightBtn?.addEventListener(
  "click",
  closePreflight
);


elements.runPreflightAgainBtn?.addEventListener(
  "click",
  renderPreflight
);



function openPreflight() {

  renderPreflight();


  elements.preflightModal?.classList.add(
    "open"
  );


  document.body.classList.add(
    "modal-open"
  );

}



function closePreflight() {

  elements.preflightModal?.classList.remove(
    "open"
  );


  document.body.classList.remove(
    "modal-open"
  );

}



function runPreflightChecks() {

  const issues =
    [];


  const groups =
    buildPageGroups();


  groups.forEach(
    function(group) {

      if (
        group.incomplete
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Page " +
            group.pageNumber +
            " has an incomplete layout",

          detail:
            LAYOUTS[
              group.layout
            ].label +
            " expects " +
            group.requestedCount +
            " photos."

        });

      }

    }
  );


  state.photos.forEach(
    function(photo, index) {

      const number =
        index + 1;


      if (
        !photo.date
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            number +
            " is missing a date",

          detail:
            photo.fileName,

          photoId:
            photo.id

        });

      }


      if (
        !photo.location.trim()
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            number +
            " is missing a location",

          detail:
            photo.fileName,

          photoId:
            photo.id

        });

      }


      if (
        !photo.description.trim()
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            number +
            " has no description",

          detail:
            photo.fileName,

          photoId:
            photo.id

        });

      }

    }
  );


  return {

    photos:
      state.photos.length,

    pages:
      buildBookPageData().length,

    errors:
      issues.filter(
        item =>
          item.severity ===
          "error"
      ),

    warnings:
      issues.filter(
        item =>
          item.severity ===
          "warning"
      ),

    issues:
      issues

  };

}



function renderPreflight() {

  if (
    !elements.preflightSummary ||
    !elements.preflightIssues
  ) {

    return;

  }


  const result =
    runPreflightChecks();


  elements.preflightSummary.innerHTML = `

    <div class="preflight-stat">
      <strong>${result.photos}</strong>
      <span>Photos</span>
    </div>

    <div class="preflight-stat">
      <strong>${result.pages}</strong>
      <span>Pages</span>
    </div>

    <div class="preflight-stat">
      <strong>${result.errors.length}</strong>
      <span>Errors</span>
    </div>

    <div class="preflight-stat">
      <strong>${result.warnings.length}</strong>
      <span>Warnings</span>
    </div>

  `;


  elements.preflightIssueCount.textContent =
    result.issues.length +
    " items";


  elements.preflightIssues.innerHTML =
    "";


  if (
    result.issues.length ===
    0
  ) {

    elements.preflightIssues.innerHTML = `

      <div class="preflight-empty">

        <strong>
          ✓ Album looks ready
        </strong>

        <span>
          No issues were detected.
        </span>

      </div>

    `;

    return;

  }


  result.issues.forEach(
    function(issue) {

      const row =
        document.createElement(
          "div"
        );


      row.className =
        "issue-row " +
        issue.severity;


      row.innerHTML = `

        <div class="issue-icon">
          ⚠
        </div>

        <div class="issue-copy">

          <strong>
            ${escapeHTML(
              issue.title
            )}
          </strong>

          <span>
            ${escapeHTML(
              issue.detail
            )}
          </span>

        </div>

      `;


      elements.preflightIssues.appendChild(
        row
      );

    }
  );

}



// =========================================================
// PRINT SAFETY
// =========================================================

async function prepareAndPrint() {

  if (
    state.photos.length ===
    0
  ) {

    alert(
      "Add at least one photo first."
    );

    return;

  }


  if (
    isIOSDevice()
  ) {

    alert(
      "For now, full album printing is disabled on iPhone so Safari does not crash again. Your album is safe. Use Backup Album first. We will add the mobile-safe PDF exporter next."
    );

    return;

  }


  // Desktop fallback.
  // Rebuild the whole album only on non-iOS.
  await printDesktopAlbum();

}



async function printDesktopAlbum() {

  const pages =
    buildBookPageData();


  elements.bookPreview.innerHTML =
    "";


  releaseAllRuntimeUrls();


  pages.forEach(
    function(data) {

      const page =
        data.type ===
        "cover"
          ? createCoverPage()
          : createContentPage(
              data.group
            );


      elements.bookPreview.appendChild(
        page
      );

    }
  );


  if (
    document.fonts?.ready
  ) {

    await document.fonts.ready;

  }


  window.print();


  setTimeout(
    function() {

      releaseAllRuntimeUrls();

      renderCurrentPreviewPage();

    },
    1000
  );

}



elements.printBtn?.addEventListener(
  "click",
  prepareAndPrint
);


elements.finalPrintBtn?.addEventListener(
  "click",
  prepareAndPrint
);


elements.preflightPrintBtn?.addEventListener(
  "click",
  prepareAndPrint
);



// =========================================================
// NEW BOOK
// =========================================================

elements.newBookBtn?.addEventListener(
  "click",
  async function() {

    if (
      !confirm(
        "Start a new album? Your current album stored in this browser will be deleted."
      )
    ) {

      return;

    }


    releaseAllRuntimeUrls();

    releaseAllThumbnailUrls();


    state =
      createDefaultState();


    try {

      const database =
        await openDatabase();


      const transaction =
        database.transaction(
          STORE_NAME,
          "readwrite"
        );


      transaction
        .objectStore(
          STORE_NAME
        )
        .delete(
          PROJECT_KEY
        );


      database.close();

    }

    catch (error) {

      console.error(
        error
      );

    }


    currentPreviewIndex =
      0;


    syncControls();

    renderEditorShell();

    renderCurrentPreviewPage();


    setSaveStatus(
      "New album",
      "saved"
    );

  }
);



// =========================================================
// FINAL PREVIEW KEYBOARD
// =========================================================

document.addEventListener(
  "keydown",
  function(event) {

    if (
      elements.preflightModal?.classList.contains(
        "open"
      ) &&
      event.key ===
      "Escape"
    ) {

      closePreflight();

      return;

    }


    if (
      !elements.finalPreview?.classList.contains(
        "open"
      )
    ) {

      return;

    }


    if (
      event.key ===
      "ArrowLeft"
    ) {

      elements.previousPageBtn.click();

    }


    else if (
      event.key ===
      "ArrowRight"
    ) {

      elements.nextPageBtn.click();

    }


    else if (
      event.key ===
      "Escape"
    ) {

      closeFinalPreview();

    }

  }
);



// =========================================================
// FORMAT DATE
// =========================================================

function formatDate(
  value
) {

  const parts =
    value
      .split("-")
      .map(
        Number
      );


  if (
    parts.length !==
    3
  ) {

    return value;

  }


  const date =
    new Date(
      parts[0],
      parts[1] -
      1,
      parts[2]
    );


  return new Intl.DateTimeFormat(
    undefined,
    {
      year: "numeric",
      month: "long",
      day: "numeric"
    }
  ).format(
    date
  );

}



// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHTML(
  value
) {

  return String(
    value ||
    ""
  )
    .replaceAll(
      "&",
      "&amp;"
    )
    .replaceAll(
      "<",
      "&lt;"
    )
    .replaceAll(
      ">",
      "&gt;"
    )
    .replaceAll(
      '"',
      "&quot;"
    )
    .replaceAll(
      "'",
      "&#039;"
    );

}



// =========================================================
// FILE NAME
// =========================================================

function sanitizeFileName(
  value
) {

  const clean =
    String(
      value ||
      "memory-book"
    )
      .replace(
        /[<>:"/\\|?*\x00-\x1F]/g,
        ""
      )
      .trim()
      .replace(
        /\s+/g,
        "-"
      );


  return clean ||
    "memory-book";

}



// =========================================================
// CLEANUP
// =========================================================

window.addEventListener(
  "beforeunload",
  function() {

    releaseAllRuntimeUrls();

    releaseAllThumbnailUrls();

  }
);



// =========================================================
// INITIALIZE
// =========================================================

async function initializeApp() {

  normalizeCover();

  syncControls();

  renderEditorShell();

  renderCurrentPreviewPage();

  await loadProject();

}



initializeApp();