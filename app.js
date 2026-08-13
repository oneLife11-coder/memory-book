// =========================================================
// MEMORY BOOK
// EMERGENCY IPHONE PRINT RECOVERY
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

let preparedPhotos =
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

const loadingText =
  document.getElementById(
    "loadingText"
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
// LOAD PROJECT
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
      project.photos.length ===
      0
    ) {

      throw new Error(
        "The saved album does not contain any photos."
      );

    }


    loadingCard.classList.add(
      "hidden"
    );


    readyCard.classList.remove(
      "hidden"
    );


    const pages =
      buildPageGroups().length +
      (
        project.cover?.enabled
          ? 1
          : 0
      );


    albumSummary.textContent =
      project.photos.length +
      " photos • " +
      pages +
      " A4 pages";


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


    const count =
      LAYOUTS[
        layout
      ].count;


    groups.push({

      pageNumber:
        pageNumber,

      layout:
        layout,

      photos:
        project.photos.slice(
          index,
          index +
          count
        )

    });


    index +=
      count;


    pageNumber +=
      1;

  }


  return groups;

}



// =========================================================
// PREPARE & PRINT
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


  progressCard.classList.remove(
    "hidden"
  );


  statusEl.textContent =
    "Preparing print...";


  try {

    preparedPhotos.clear();


    const photos =
      project.photos;


    for (
      let i = 0;
      i <
      photos.length;
      i++
    ) {

      const photo =
        photos[i];


      progressText.textContent =
        "Optimizing photo " +
        (i + 1) +
        " of " +
        photos.length;


      progressBar.style.width =
        Math.round(
          (
            i /
            photos.length
          ) *
          70
        ) +
        "%";


      const optimized =
        await optimizePhoto(
          photo.blob,
          photo.width,
          photo.height
        );


      preparedPhotos.set(
        photo.id,
        optimized
      );


      // Give iOS time to clean up
      // temporary decode memory.
      await wait(
        50
      );

    }


    progressText.textContent =
      "Building A4 pages...";


    progressBar.style.width =
      "78%";


    await buildPrintableAlbum();


    progressText.textContent =
      "Loading printable pages...";


    progressBar.style.width =
      "88%";


    await waitForImages();


    if (
      document.fonts &&
      document.fonts.ready
    ) {

      await document.fonts.ready;

    }


    progressBar.style.width =
      "100%";


    progressText.textContent =
      "Opening print screen...";


    statusEl.textContent =
      "Print ready";


    await wait(
      300
    );


    window.print();


    printBtn.disabled =
      false;


    printBtnLarge.disabled =
      false;

  }

  catch (error) {

    console.error(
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
// OPTIMIZE ONE PHOTO
// =========================================================

function optimizePhoto(
  blob,
  width,
  height
) {

  return new Promise(
    function(resolve, reject) {

      if (
        !blob
      ) {

        reject(
          new Error(
            "A photo is missing its stored image data."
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
              Around 1600–2000 px is plenty
              for these A4 album placements
              while staying far lighter than
              the original iPhone images.
            */

            const maxDimension =
              1800;


            const scale =
              Math.min(
                1,
                maxDimension /
                Math.max(
                  image.naturalWidth,
                  image.naturalHeight
                )
              );


            const targetWidth =
              Math.max(
                1,
                Math.round(
                  image.naturalWidth *
                  scale
                )
              );


            const targetHeight =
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


            context.drawImage(
              image,
              0,
              0,
              targetWidth,
              targetHeight
            );


            canvas.toBlob(
              function(outputBlob) {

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
                  !outputBlob
                ) {

                  reject(
                    new Error(
                      "Could not optimize one of the photos."
                    )
                  );

                  return;

                }


                resolve(
                  outputBlob
                );

              },
              "image/jpeg",
              .82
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
              "One of the stored photos could not be decoded."
            )
          );

        };


      image.src =
        temporaryUrl;

    }
  );

}



// =========================================================
// BUILD PRINTABLE ALBUM
// =========================================================

async function buildPrintableAlbum() {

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
// PHOTO URL
// =========================================================

function createOptimizedUrl(
  photo
) {

  const blob =
    preparedPhotos.get(
      photo.id
    );


  if (
    !blob
  ) {

    throw new Error(
      "A prepared photo is missing."
    );

  }


  return URL.createObjectURL(
    blob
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
    photo.fit ===
    "cover"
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
      photo.zoom ||
      1
    ) +
    ") rotate(" +
    (
      photo.rotation ||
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
    cover.fit ===
    "contain"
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
      cover.zoom ||
      1
    ) +
    ") rotate(" +
    (
      cover.rotation ||
      0
    ) +
    "deg)";

}



// =========================================================
// COVER PHOTO
// =========================================================

function getCoverPhoto() {

  const coverId =
    project.cover?.photoId;


  return (
    project.photos.find(
      function(photo) {

        return (
          photo.id ===
          coverId
        );

      }
    ) ||
    project.photos[0]
  );

}



// =========================================================
// COVER PAGE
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


  const url =
    createOptimizedUrl(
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
            src="${url}"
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
          src="${url}"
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
            src="${url}"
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


  const classNames = {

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
      classNames[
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
// PHOTO CELL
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


  const date =
    photo.date
      ? formatDate(
          photo.date
        )
      : "";


  const location =
    photo.location ||
    "";


  const url =
    createOptimizedUrl(
      photo
    );


  cell.innerHTML = `

    <div class="layout-photo-frame">

      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          src="${url}"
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
// FULL PHOTO PAGE
// =========================================================

function createFullPhotoPage(
  page,
  photo,
  pageNumber
) {

  const url =
    createOptimizedUrl(
      photo
    );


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
          src="${url}"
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
// WAIT FOR IMAGES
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

          return Promise.resolve();

        }


        return new Promise(
          function(resolve) {

            image.onload =
              resolve;

            image.onerror =
              resolve;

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


  return new Intl.DateTimeFormat(
    undefined,
    {
      year: "numeric",
      month: "long",
      day: "numeric"
    }
  ).format(
    new Date(
      parts[0],
      parts[1] - 1,
      parts[2]
    )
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