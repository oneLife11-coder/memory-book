// =========================================================
// MEMORY BOOK
// IPHONE DIRECT PRINT RECOVERY V2
//
// FIXES:
// - No blob URLs used inside printable pages
// - Photos converted to embedded JPEG data URLs
// - Lower memory usage for iPhone Safari
// - Keeps existing IndexedDB album
// - Preserves layouts, captions, crops and cover
// =========================================================


const DATABASE_NAME =
  "MemoryBookCreator";

const DATABASE_VERSION =
  1;

const STORE_NAME =
  "projects";

const PROJECT_KEY =
  "current-project";


const LAYOUTS = {

  single: {
    count: 1
  },

  full: {
    count: 1
  },

  "two-horizontal": {
    count: 2
  },

  "two-vertical": {
    count: 2
  },

  "three-featured": {
    count: 3
  },

  "four-grid": {
    count: 4
  },

  scrapbook: {
    count: 3
  }

};


let project = null;


/*
  Map:

  photo ID
      ↓
  normal embedded JPEG data URL

  These are NOT blob: URLs.
*/
const preparedPhotos =
  new Map();



// =========================================================
// ELEMENTS
// =========================================================

const statusEl =
  document.getElementById(
    "status"
  );

const loadingCard =
  document.getElementById(
    "loadingCard"
  );

const readyCard =
  document.getElementById(
    "readyCard"
  );

const albumSummary =
  document.getElementById(
    "albumSummary"
  );

const errorCard =
  document.getElementById(
    "errorCard"
  );

const errorText =
  document.getElementById(
    "errorText"
  );

const progressCard =
  document.getElementById(
    "progressCard"
  );

const progressText =
  document.getElementById(
    "progressText"
  );

const progressBar =
  document.getElementById(
    "progressBar"
  );

const printBook =
  document.getElementById(
    "printBook"
  );

const printBtn =
  document.getElementById(
    "printBtn"
  );

const printBtnLarge =
  document.getElementById(
    "printBtnLarge"
  );



// =========================================================
// DATABASE
// =========================================================

function openDatabase() {

  return new Promise(
    function(resolve, reject) {

      const request =
        indexedDB.open(
          DATABASE_NAME,
          DATABASE_VERSION
        );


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


      request.onupgradeneeded =
        function(event) {

          const database =
            event.target.result;


          if (
            !database
              .objectStoreNames
              .contains(
                STORE_NAME
              )
          ) {

            database.createObjectStore(
              STORE_NAME
            );

          }

        };

    }
  );

}



// =========================================================
// LOAD EXISTING ALBUM
// =========================================================

async function loadProject() {

  try {

    statusEl.textContent =
      "Recovering album...";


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


    project =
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


    if (
      !project
    ) {

      throw new Error(
        "No saved album was found in this Safari browser."
      );

    }


    if (
      !Array.isArray(
        project.photos
      ) ||
      project.photos.length === 0
    ) {

      throw new Error(
        "Your saved album does not contain any photos."
      );

    }


    loadingCard.classList.add(
      "hidden"
    );


    readyCard.classList.remove(
      "hidden"
    );


    const totalPages =
      buildPageGroups().length +
      (
        project.cover?.enabled
          ? 1
          : 0
      );


    albumSummary.textContent =
      project.photos.length +
      " photos • " +
      totalPages +
      " A4 album pages";


    statusEl.textContent =
      "Album recovered";


    printBtn.disabled =
      false;

  }

  catch (error) {

    console.error(
      error
    );


    loadingCard.classList.add(
      "hidden"
    );


    errorCard.classList.remove(
      "hidden"
    );


    errorText.textContent =
      error.message;


    statusEl.textContent =
      "Recovery failed";

  }

}



// =========================================================
// BUILD PAGE GROUPS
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
    project.photos.length
  ) {

    const leader =
      project.photos[
        index
      ];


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


    const actualCount =
      Math.min(
        requestedCount,
        project.photos.length -
        index
      );


    groups.push({

      pageNumber:
        pageNumber,

      layout:
        layout,

      photos:
        project.photos.slice(
          index,
          index +
          actualCount
        )

    });


    index +=
      actualCount;


    pageNumber +=
      1;

  }


  return groups;

}



// =========================================================
// PREPARE ALBUM
// =========================================================

async function prepareAndPrint() {

  if (
    !project
  ) {

    return;

  }


  printBtn.disabled =
    true;


  printBtnLarge.disabled =
    true;


  readyCard.classList.add(
    "hidden"
  );


  errorCard.classList.add(
    "hidden"
  );


  progressCard.classList.remove(
    "hidden"
  );


  statusEl.textContent =
    "Preparing print...";


  preparedPhotos.clear();


  printBook.innerHTML =
    "";


  try {

    /*
      IMPORTANT:

      We convert each original image to a reasonably sized
      JPEG and store it as a normal data:image/jpeg URL.

      Safari's print process can carry these images into
      print preview without depending on WebKit blob URLs.
    */

    for (
      let index = 0;
      index <
      project.photos.length;
      index += 1
    ) {

      const photo =
        project.photos[
          index
        ];


      progressText.textContent =
        "Preparing photo " +
        (index + 1) +
        " of " +
        project.photos.length;


      updateProgress(
        (
          index /
          project.photos.length
        ) *
        72
      );


      const dataUrl =
        await createPrintDataUrl(
          photo.blob
        );


      preparedPhotos.set(
        photo.id,
        dataUrl
      );


      /*
        Small pause is deliberate.

        It gives WebKit time to release temporary
        image/canvas decoding memory.
      */
      await wait(
        35
      );

    }


    progressText.textContent =
      "Building album pages...";


    updateProgress(
      78
    );


    buildPrintableAlbum();


    progressText.textContent =
      "Loading photographs...";


    updateProgress(
      86
    );


    await waitForImages();


    if (
      document.fonts &&
      document.fonts.ready
    ) {

      progressText.textContent =
        "Loading album fonts...";


      await document.fonts.ready;

    }


    updateProgress(
      96
    );


    /*
      Give Safari a moment after constructing
      the printable DOM before opening AirPrint.
    */
    await wait(
      500
    );


    updateProgress(
      100
    );


    progressText.textContent =
      "Opening print options...";


    statusEl.textContent =
      "Print ready";


    await wait(
      250
    );


    window.print();


    printBtn.disabled =
      false;


    printBtnLarge.disabled =
      false;

  }

  catch (error) {

    console.error(
      "Print preparation failed:",
      error
    );


    progressCard.classList.add(
      "hidden"
    );


    errorCard.classList.remove(
      "hidden"
    );


    errorText.textContent =
      "Print preparation failed: " +
      error.message;


    statusEl.textContent =
      "Print failed";


    printBtn.disabled =
      false;


    printBtnLarge.disabled =
      false;

  }

}



// =========================================================
// PROGRESS
// =========================================================

function updateProgress(
  value
) {

  progressBar.style.width =
    Math.round(
      value
    ) +
    "%";

}



// =========================================================
// CONVERT ORIGINAL PHOTO TO EMBEDDED JPEG
// =========================================================

function createPrintDataUrl(
  blob
) {

  return new Promise(
    function(resolve, reject) {

      if (
        !blob
      ) {

        reject(
          new Error(
            "One of the stored photographs is missing."
          )
        );

        return;

      }


      const temporaryUrl =
        URL.createObjectURL(
          blob
        );


      const image =
        new Image();


      image.onload =
        function() {

          try {

            /*
              1400px maximum dimension is a compromise:

              - much smaller than original iPhone photos
              - sufficient for a normal home-printed album
              - drastically easier on Safari memory

              Multi-photo pages receive even more effective DPI.
            */

            const maxDimension =
              1400;


            const naturalWidth =
              image.naturalWidth;


            const naturalHeight =
              image.naturalHeight;


            const scale =
              Math.min(
                1,
                maxDimension /
                Math.max(
                  naturalWidth,
                  naturalHeight
                )
              );


            const targetWidth =
              Math.max(
                1,
                Math.round(
                  naturalWidth *
                  scale
                )
              );


            const targetHeight =
              Math.max(
                1,
                Math.round(
                  naturalHeight *
                  scale
                )
              );


            const canvas =
              document.createElement(
                "canvas"
              );


            canvas.width =
              targetWidth;


            canvas.height =
              targetHeight;


            const context =
              canvas.getContext(
                "2d",
                {
                  alpha: false
                }
              );


            /*
              Fill white first so HEIC/JPEG transparency
              oddities cannot become black.
            */

            context.fillStyle =
              "#ffffff";


            context.fillRect(
              0,
              0,
              targetWidth,
              targetHeight
            );


            context.drawImage(
              image,
              0,
              0,
              targetWidth,
              targetHeight
            );


            /*
              DATA URL instead of canvas.toBlob().

              This is the important Safari printing fix.
            */

            const dataUrl =
              canvas.toDataURL(
                "image/jpeg",
                0.76
              );


            URL.revokeObjectURL(
              temporaryUrl
            );


            image.onload =
              null;


            image.onerror =
              null;


            image.src =
              "";


            canvas.width =
              1;


            canvas.height =
              1;


            resolve(
              dataUrl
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
              "One of the saved photographs could not be decoded."
            )
          );

        };


      image.src =
        temporaryUrl;

    }
  );

}



// =========================================================
// GET PREPARED IMAGE
// =========================================================

function getPreparedImage(
  photo
) {

  const dataUrl =
    preparedPhotos.get(
      photo.id
    );


  if (
    !dataUrl
  ) {

    throw new Error(
      "A prepared photograph is missing."
    );

  }


  return dataUrl;

}



// =========================================================
// BUILD PRINT ALBUM
// =========================================================

function buildPrintableAlbum() {

  printBook.innerHTML =
    "";


  if (
    project.cover?.enabled
  ) {

    printBook.appendChild(
      createCoverPage()
    );

  }


  const groups =
    buildPageGroups();


  groups.forEach(
    function(group) {

      printBook.appendChild(
        createContentPage(
          group
        )
      );

    }
  );

}



// =========================================================
// PHOTO STYLE
// =========================================================

function applyPhotoStyle(
  image,
  photo
) {

  image.style.objectFit =
    photo.fit === "cover"
      ? "cover"
      : "contain";


  image.style.objectPosition =
    (
      photo.positionX ??
      50
    ) +
    "% " +
    (
      photo.positionY ??
      50
    ) +
    "%";


  image.style.transform =
    "scale(" +
    (
      Number(
        photo.zoom
      ) ||
      1
    ) +
    ") rotate(" +
    (
      Number(
        photo.rotation
      ) ||
      0
    ) +
    "deg)";

}



// =========================================================
// COVER STYLE
// =========================================================

function applyCoverStyle(
  image
) {

  const cover =
    project.cover ||
    {};


  image.style.objectFit =
    cover.fit === "contain"
      ? "contain"
      : "cover";


  image.style.objectPosition =
    (
      cover.positionX ??
      50
    ) +
    "% " +
    (
      cover.positionY ??
      50
    ) +
    "%";


  image.style.transform =
    "scale(" +
    (
      Number(
        cover.zoom
      ) ||
      1
    ) +
    ") rotate(" +
    (
      Number(
        cover.rotation
      ) ||
      0
    ) +
    "deg)";

}



// =========================================================
// COVER PHOTO
// =========================================================

function getCoverPhoto() {

  const selectedId =
    project.cover?.photoId;


  return (
    project.photos.find(
      function(photo) {

        return (
          photo.id ===
          selectedId
        );

      }
    ) ||
    project.photos[0]
  );

}



// =========================================================
// CREATE COVER
// =========================================================

function createCoverPage() {

  const page =
    document.createElement(
      "article"
    );


  page.className =
    "a4-page theme-" +
    (
      project.theme ||
      "classic"
    );


  const photo =
    getCoverPhoto();


  const imageSource =
    getPreparedImage(
      photo
    );


  const cover =
    project.cover ||
    {};


  const title =
    escapeHTML(
      cover.title ||
      project.bookTitle ||
      "Memory Book"
    );


  const subtitle =
    escapeHTML(
      cover.subtitle ||
      ""
    );


  const date =
    escapeHTML(
      cover.dateRange ||
      ""
    );


  if (
    cover.style ===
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
            src="${imageSource}"
          >

        </div>

        <div class="cover-minimal-date">
          ${date}
        </div>

      </div>

    `;

  }


  else if (
    cover.style ===
    "full"
  ) {

    page.innerHTML = `

      <div class="cover-full-background">

        <img
          class="cover-photo"
          src="${imageSource}"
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
            src="${imageSource}"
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
    (
      project.theme ||
      "classic"
    );


  if (
    group.layout === "full"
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
            project.bookTitle
          )}
        </div>

        <div class="page-number">
          ${
            project.showPageNumbers !==
            false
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


  if (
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


    return page;

  }


  const layoutClasses = {

    single:
      "single-layout",

    "two-horizontal":
      "two-horizontal-layout",

    "two-vertical":
      "two-vertical-layout",

    "three-featured":
      "three-featured-layout",

    "four-grid":
      "four-grid-layout"

  };


  container.className =
    "page-layout-container " +
    (
      layoutClasses[
        group.layout
      ] ||
      "single-layout"
    );


  group.photos.forEach(
    function(photo) {

      container.appendChild(
        createPhotoCell(
          photo
        )
      );

    }
  );


  return page;

}



// =========================================================
// CREATE PHOTO CELL
// =========================================================

function createPhotoCell(
  photo
) {

  const cell =
    document.createElement(
      "div"
    );


  cell.className =
    "layout-cell";


  const formattedDate =
    photo.date
      ? formatDate(
          photo.date
        )
      : "";


  const location =
    photo.location ||
    "";


  const source =
    getPreparedImage(
      photo
    );


  cell.innerHTML = `

    <div class="layout-photo-frame">

      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          src="${source}"
        >

      </div>

    </div>

    <div class="cell-caption">

      <div class="cell-date-location">

        ${escapeHTML(
          formattedDate
        )}

        ${
          formattedDate &&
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
          photo.description ||
          ""
        )}
      </div>

    </div>

  `;


  applyPhotoStyle(
    cell.querySelector(
      ".layout-photo"
    ),
    photo
  );


  return cell;

}



// =========================================================
// FULL PAGE
// =========================================================

function createFullPhotoPage(
  page,
  photo,
  pageNumber
) {

  const source =
    getPreparedImage(
      photo
    );


  const formattedDate =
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
          src="${source}"
        >

      </div>

      <div class="full-photo-overlay">

        <div class="full-photo-meta">

          ${escapeHTML(
            formattedDate
          )}

          ${
            formattedDate &&
            photo.location
              ? " • "
              : ""
          }

          ${escapeHTML(
            photo.location ||
            ""
          )}

        </div>

        <div class="full-photo-description">
          ${escapeHTML(
            photo.description ||
            ""
          )}
        </div>

      </div>

    </div>

    ${
      project.showPageNumbers !==
      false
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


  applyPhotoStyle(
    page.querySelector(
      ".layout-photo"
    ),
    photo
  );

}



// =========================================================
// WAIT FOR PRINT IMAGES
// =========================================================

async function waitForImages() {

  const images =
    Array.from(
      printBook.querySelectorAll(
        "img"
      )
    );


  await Promise.all(
    images.map(
      function(image) {

        if (
          image.complete &&
          image.naturalWidth >
          0
        ) {

          if (
            image.decode
          ) {

            return image
              .decode()
              .catch(
                function() {}
              );

          }


          return Promise.resolve();

        }


        return new Promise(
          function(resolve) {

            const done =
              function() {

                image.removeEventListener(
                  "load",
                  done
                );

                image.removeEventListener(
                  "error",
                  done
                );

                resolve();

              };


            image.addEventListener(
              "load",
              done
            );


            image.addEventListener(
              "error",
              done
            );

          }
        );

      }
    )
  );

}



// =========================================================
// DATE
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
    parts.length !== 3
  ) {

    return value;

  }


  const date =
    new Date(
      parts[0],
      parts[1] - 1,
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
// HTML ESCAPE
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
// WAIT
// =========================================================

function wait(
  milliseconds
) {

  return new Promise(
    function(resolve) {

      setTimeout(
        resolve,
        milliseconds
      );

    }
  );

}



// =========================================================
// BUTTONS
// =========================================================

printBtn.addEventListener(
  "click",
  prepareAndPrint
);


printBtnLarge.addEventListener(
  "click",
  prepareAndPrint
);



// =========================================================
// START
// =========================================================

loadProject();