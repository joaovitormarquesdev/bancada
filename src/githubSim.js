// Simulador de uma página de repositório do GitHub (tema escuro).
// O que é do GitHub fica em inglês, como no site real; a barra de dica e os avisos explicam em português.

import { compararLinhas } from './diffLinhas.js';

// Ícones oficiais do GitHub: @primer/octicons, licença MIT, (c) GitHub Inc.
const ICONES = {
  'code': 'm11.28 3.22 4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L13.94 8l-3.72-3.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-6.56 0a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.06 8l3.72 3.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L.47 8.53a.75.75 0 0 1 0-1.06Z',
  'issue-opened': 'M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z',
  'issue-closed': 'M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5ZM16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z',
  'git-pull-request': 'M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z',
  'git-merge': 'M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z',
  'play': 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm4.879-2.773 4.264 2.559a.25.25 0 0 1 0 .428l-4.264 2.559A.25.25 0 0 1 6 10.559V5.442a.25.25 0 0 1 .379-.215Z',
  'tag': 'M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z',
  'star': 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z',
  'star-fill': 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z',
  'repo-forked': 'M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z',
  'eye': 'M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.83.88 9.576.43 8.898a1.62 1.62 0 0 1 0-1.798c.45-.677 1.367-1.931 2.637-3.022C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.622 1.241 1.75 2.366 2.717C5.176 11.758 6.527 12.5 8 12.5c1.473 0 2.825-.742 3.955-1.715 1.124-.967 1.954-2.096 2.366-2.717a.12.12 0 0 0 0-.136c-.412-.621-1.242-1.75-2.366-2.717C10.824 4.242 9.473 3.5 8 3.5c-1.473 0-2.825.742-3.955 1.715-1.124.967-1.954 2.096-2.366 2.717ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z',
  'file-directory-fill': 'M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z',
  'file': 'M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5Zm6.75.062V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z',
  'git-branch': 'M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z',
  'triangle-down': 'm4.427 7.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.396 7H4.604a.25.25 0 0 0-.177.427Z',
  'copy': 'M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25ZM5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z',
  'check': 'M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z',
  'download': 'M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14ZM7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z',
  'terminal': 'M0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25Zm1.75-.25a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25ZM7.25 8a.749.749 0 0 1-.22.53l-2.25 2.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L5.44 8 3.72 6.28a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l2.25 2.25c.141.14.22.331.22.53Zm1.5 1.5h3a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5Z',
  'search': 'M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z',
  'history': 'm.427 1.927 1.215 1.215a8.002 8.002 0 1 1-1.6 5.685.75.75 0 1 1 1.493-.154 6.5 6.5 0 1 0 1.18-4.458l1.358 1.358A.25.25 0 0 1 3.896 6H.25A.25.25 0 0 1 0 5.75V2.104a.25.25 0 0 1 .427-.177ZM7.75 4a.75.75 0 0 1 .75.75v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5A.75.75 0 0 1 7.75 4Z',
  'book': 'M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z',
  'law': 'M8.75.75V2h.985c.304 0 .603.08.867.231l1.29.736c.038.022.08.033.124.033h2.234a.75.75 0 0 1 0 1.5h-.427l2.111 4.692a.75.75 0 0 1-.154.838l-.53-.53.529.531-.001.002-.002.002-.006.006-.006.005-.01.01-.045.04c-.21.176-.441.327-.686.45C14.556 10.78 13.88 11 13 11a4.498 4.498 0 0 1-2.023-.454 3.544 3.544 0 0 1-.686-.45l-.045-.04-.016-.015-.006-.006-.004-.004v-.001a.75.75 0 0 1-.154-.838L12.178 4.5h-.162c-.305 0-.604-.079-.868-.231l-1.29-.736a.245.245 0 0 0-.124-.033H8.75V13h2.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5h2.5V3.5h-.984a.245.245 0 0 0-.124.033l-1.289.737c-.265.15-.564.23-.869.23h-.162l2.112 4.692a.75.75 0 0 1-.154.838l-.53-.53.529.531-.001.002-.002.002-.006.006-.016.015-.045.04c-.21.176-.441.327-.686.45C4.556 10.78 3.88 11 3 11a4.498 4.498 0 0 1-2.023-.454 3.544 3.544 0 0 1-.686-.45l-.045-.04-.016-.015-.006-.006-.004-.004v-.001a.75.75 0 0 1-.154-.838L2.178 4.5H1.75a.75.75 0 0 1 0-1.5h2.234a.249.249 0 0 0 .125-.033l1.288-.737c.265-.15.564-.23.869-.23h.984V.75a.75.75 0 0 1 1.5 0Zm2.945 8.477c.285.135.718.273 1.305.273s1.02-.138 1.305-.273L13 6.327Zm-10 0c.285.135.718.273 1.305.273s1.02-.138 1.305-.273L3 6.327Z',
  'check-circle-fill': 'M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm3.78-9.72a.751.751 0 0 0-.018-1.042.751.751 0 0 0-1.042-.018L6.75 9.19 5.28 7.72a.751.751 0 0 0-1.042.018.751.751 0 0 0-.018 1.042l2 2a.75.75 0 0 0 1.06 0Z',
  'x-circle-fill': 'M2.343 13.657A8 8 0 1 1 13.658 2.343 8 8 0 0 1 2.343 13.657ZM6.03 4.97a.751.751 0 0 0-1.042.018.751.751 0 0 0-.018 1.042L6.94 8 4.97 9.97a.749.749 0 0 0 .326 1.275.749.749 0 0 0 .734-.215L8 9.06l1.97 1.97a.749.749 0 0 0 1.275-.326.749.749 0 0 0-.215-.734L9.06 8l1.97-1.97a.749.749 0 0 0-.326-1.275.749.749 0 0 0-.734.215L8 6.94Z',
  'comment': 'M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z',
  'package': 'm8.878.392 5.25 3.045c.54.314.872.89.872 1.514v6.098a1.75 1.75 0 0 1-.872 1.514l-5.25 3.045a1.75 1.75 0 0 1-1.756 0l-5.25-3.045A1.75 1.75 0 0 1 1 11.049V4.951c0-.624.332-1.201.872-1.514L7.122.392a1.75 1.75 0 0 1 1.756 0ZM7.875 1.69l-4.63 2.685L8 7.133l4.755-2.758-4.63-2.685a.248.248 0 0 0-.25 0ZM2.5 5.677v5.372c0 .09.047.171.125.216l4.625 2.683V8.432Zm6.25 8.271 4.625-2.683a.25.25 0 0 0 .125-.216V5.677L8.75 8.432Z',
  'file-zip': 'M3.5 1.75v11.5c0 .09.048.173.126.217a.75.75 0 0 1-.752 1.298A1.748 1.748 0 0 1 2 13.25V1.75C2 .784 2.784 0 3.75 0h5.586c.464 0 .909.185 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0 1 12.25 15h-.5a.75.75 0 0 1 0-1.5h.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177L9.513 1.573a.25.25 0 0 0-.177-.073H7.25a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5h-3a.25.25 0 0 0-.25.25Zm3.75 8.75h.5c.966 0 1.75.784 1.75 1.75v3a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1-.75-.75v-3c0-.966.784-1.75 1.75-1.75ZM6 5.25a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 6 5.25Zm.75 2.25h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM8 6.75A.75.75 0 0 1 8.75 6h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 8 6.75ZM8.75 3h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM8 9.75A.75.75 0 0 1 8.75 9h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 8 9.75Zm-1 2.5v2.25h1v-2.25a.25.25 0 0 0-.25-.25h-.5a.25.25 0 0 0-.25.25Z',
  'x': 'M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z',
  'git-commit': 'M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
  'thumbsup': 'M8.347.631A.75.75 0 0 1 9.123.26l.238.04a3.25 3.25 0 0 1 2.591 4.098L11.494 6h.665a3.25 3.25 0 0 1 3.118 4.167l-1.135 3.859A2.751 2.751 0 0 1 11.503 16H6.586a3.75 3.75 0 0 1-2.184-.702A1.75 1.75 0 0 1 3 16H1.75A1.75 1.75 0 0 1 0 14.25v-6.5C0 6.784.784 6 1.75 6h3.417a.25.25 0 0 0 .217-.127ZM4.75 13.649l.396.33c.404.337.914.521 1.44.521h4.917a1.25 1.25 0 0 0 1.2-.897l1.135-3.859A1.75 1.75 0 0 0 12.159 7.5H10.5a.75.75 0 0 1-.721-.956l.731-2.558a1.75 1.75 0 0 0-1.127-2.14L6.69 6.611a1.75 1.75 0 0 1-1.523.889H4.75ZM3.25 7.5h-1.5a.25.25 0 0 0-.25.25v6.5c0 .138.112.25.25.25H3a.25.25 0 0 0 .25-.25Z',
  'pulse': 'M6 2c.306 0 .582.187.696.471L10 10.731l1.304-3.26A.751.751 0 0 1 12 7h3.25a.75.75 0 0 1 0 1.5h-2.742l-1.812 4.528a.751.751 0 0 1-1.392 0L6 4.77 4.696 8.03A.75.75 0 0 1 4 8.5H.75a.75.75 0 0 1 0-1.5h2.742l1.812-4.529A.751.751 0 0 1 6 2Z',
  'trash': 'M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM4.496 6.675l.66 6.6a.25.25 0 0 0 .249.225h5.19a.25.25 0 0 0 .249-.225l.66-6.6a.75.75 0 0 1 1.492.149l-.66 6.6A1.748 1.748 0 0 1 10.595 15h-5.19a1.75 1.75 0 0 1-1.741-1.575l-.66-6.6a.75.75 0 1 1 1.492-.15ZM6.5 1.75V3h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z',
};

const OCTOCAT = 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

const ico = (nome, cls = '') =>
  `<svg class="gh-i ${cls}" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${ICONES[nome]}"/></svg>`;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const DONO = 'equipe-ti';
const REPO = 'monitor-rede';
const EU = 'seu-usuario';
const BRANCH_PR = 'feat/teste-smb';

const PING_ANTES = `import dns from 'node:dns/promises';

// Descobre o IP de um host e mede o tempo da resposta
export async function testarHost(host) {
  const inicio = Date.now();
  const res = await dns.lookup(host);
  return { host, ip: res.address, ms: Date.now() - inicio };
}

console.log(await testarHost(process.argv[2] ?? 'github.com'));`;

const PING_DEPOIS = `import dns from 'node:dns/promises';
import { testarPorta } from './porta.js';

// Descobre o IP de um host e mede o tempo da resposta
export async function testarHost(host) {
  const inicio = Date.now();
  const res = await dns.lookup(host);
  const ms = Date.now() - inicio;
  // Porta 445: compartilhamento de pastas do Windows (SMB)
  const smbOk = await testarPorta(res.address, 445, 1500);
  return { host, ip: res.address, smbOk, ms };
}

console.log(await testarHost(process.argv[2] ?? 'github.com'));`;

const PORTA = `import net from 'node:net';

// Tenta abrir uma conexão TCP e desiste depois do tempo limite
export function testarPorta(ip, porta, limite) {
  return new Promise((resolve) => {
    const s = net.connect({ host: ip, port: porta, timeout: limite });
    const fim = (ok) => { s.destroy(); resolve(ok); };
    s.on('connect', () => fim(true));
    s.on('timeout', () => fim(false));
    s.on('error', () => fim(false));
  });
}`;

const ARQUIVOS = {
  '.github/workflows/build.yml': {
    msg: 'Testa o projeto a cada mudança',
    dias: 4,
    txt: `name: Build & Test
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install
      - run: npm test`,
  },
  'src/ping.js': { msg: 'Corrige erro quando o DNS não responde', dias: 3, txt: PING_ANTES },
  'test/ping.test.js': {
    msg: 'Adiciona os primeiros testes',
    dias: 9,
    txt: `import test from 'node:test';
import assert from 'node:assert/strict';
import { testarHost } from '../src/ping.js';

test('encontra o IP do localhost', async () => {
  const r = await testarHost('localhost');
  assert.ok(r.ip);
});`,
  },
  '.gitignore': {
    msg: 'Ignora node_modules e arquivo .env',
    dias: 14,
    txt: `# Arquivos que NUNCA devem subir para o GitHub
node_modules/
.env
*.log
dist/`,
  },
  LICENSE: {
    msg: 'Primeiro commit',
    dias: 15,
    txt: `MIT License

Copyright (c) equipe-ti

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction [...]`,
  },
  'README.md': {
    msg: 'Atualiza instruções de instalação',
    dias: 2,
    txt: `# monitor-rede

Ferramenta leve para testar DNS e portas da rede do escritório.

## Só quero instalar (sem terminal)

Abra **Releases**, na coluna da direita, e baixe o instalador pronto:

- Windows: \`monitor-rede-v1.4-win64.exe\`
- Linux: \`monitor-rede-v1.4.AppImage\`

## Quero rodar pelo código-fonte

Precisa do Node.js 20 ou mais novo.

    git clone https://github.com/equipe-ti/monitor-rede.git
    cd monitor-rede
    npm install
    npm start`,
  },
  'package.json': {
    msg: 'Adiciona script npm start',
    dias: 5,
    txt: `{
  "name": "monitor-rede",
  "version": "1.4.0",
  "description": "Testador rápido de conectividade de rede",
  "type": "module",
  "scripts": {
    "start": "node src/ping.js",
    "test": "node --test"
  },
  "license": "MIT"
}`,
  },
};

const ARQUIVOS_PR = {
  ...ARQUIVOS,
  'src/ping.js': { msg: 'Testa a porta 445 junto com o DNS', dias: 1, txt: PING_DEPOIS },
  'src/porta.js': { msg: 'Cria o teste de porta TCP', dias: 1, txt: PORTA },
};

const COMMITS = [
  { h: 'a3f81c2', msg: 'Atualiza instruções de instalação', autor: 'ana.techlead', dias: 2 },
  { h: '7be04d9', msg: 'Corrige erro quando o DNS não responde', autor: 'marcos.redes', dias: 3 },
  { h: 'c19e5a0', msg: 'Testa o projeto a cada mudança', autor: 'ana.techlead', dias: 4 },
  { h: '52d7f36', msg: 'Adiciona script npm start', autor: 'ana.techlead', dias: 5 },
  { h: 'e80b1c4', msg: 'Adiciona os primeiros testes', autor: 'marcos.redes', dias: 9 },
  { h: '1f6a92b', msg: 'Ignora node_modules e arquivo .env', autor: 'ana.techlead', dias: 14 },
  { h: '04c3de7', msg: 'Primeiro commit', autor: 'ana.techlead', dias: 15 },
];
const COMMITS_PR = [
  { h: '9d2b7e1', msg: 'Testa a porta 445 junto com o DNS', autor: 'marcos.redes', dias: 1 },
  { h: 'b64f0a8', msg: 'Cria o teste de porta TCP', autor: 'marcos.redes', dias: 1 },
];
const COMMIT_MERGE = { h: 'f07c5d3', msg: 'Merge pull request #15 from equipe-ti/feat/teste-smb', autor: EU, dias: 0 };

const ETIQUETAS = { bug: 'bug', enhancement: 'feat', documentation: 'doc' };

const criarIssues = () => [
  {
    id: 14,
    titulo: 'Programa não abre no Windows 11 ao baixar pelo Download ZIP',
    autor: 'carla.suporte',
    dias: 3,
    tag: 'bug',
    aberta: true,
    corpo: `
      <h4>Descrição</h4>
      <p>Baixei o projeto em <strong>Code → Download ZIP</strong>, extraí a pasta e dei dois cliques em <code>src/ping.js</code>. O Windows mostrou um erro de script em vez de abrir o programa.</p>
      <h4>Passos para reproduzir</h4>
      <ol><li>Clicar em <strong>Code → Download ZIP</strong></li><li>Extrair <code>monitor-rede-main.zip</code> na Área de Trabalho</li><li>Dar dois cliques em <code>src/ping.js</code></li></ol>
      <h4>O que eu esperava</h4>
      <p>Que o programa abrisse pronto para uso.</p>
      <h4>Ambiente</h4>
      <ul><li>Windows 11 Pro 23H2 (64 bits)</li><li>Node.js: não instalado</li></ul>
      <h4>Mensagem de erro</h4>
      <pre>Windows Script Host
Erro: Erro de sintaxe
Código: 800A03EA</pre>`,
    comentarios: [
      {
        autor: 'ana.techlead',
        dias: 2,
        papel: 'Member',
        html: '<p>Oi, <strong>@carla.suporte</strong>! O <strong>Download ZIP</strong> traz só o código-fonte, que precisa do Node.js para rodar. Para usar no Windows, baixe o <code>monitor-rede-v1.4-win64.exe</code> em <strong>Releases</strong>. Deixei isso mais claro no README.</p>',
      },
    ],
  },
  {
    id: 12,
    titulo: 'Adicionar teste da porta 445 (SMB) para validar pastas do Windows',
    autor: 'marcos.redes',
    dias: 7,
    tag: 'enhancement',
    aberta: true,
    corpo: `
      <h4>Descrição</h4>
      <p>No suporte N1 a gente precisa saber se o servidor de arquivos <code>SRV-ARQ01</code> responde na porta 445 (SMB). Seria ótimo ter essa checagem aqui.</p>
      <h4>Como é hoje</h4>
      <p>O programa só confere se o nome é encontrado no DNS.</p>
      <h4>Sugestão</h4>
      <p>Mostrar também se a porta <code>TCP/445</code> está aberta.</p>`,
    comentarios: [
      {
        autor: 'ana.techlead',
        dias: 6,
        papel: 'Member',
        html: '<p>Boa ideia, <strong>@marcos.redes</strong>! Pode abrir um pull request com essa mudança?</p>',
      },
    ],
  },
  {
    id: 9,
    titulo: 'README não explica qual versão do Node.js instalar',
    autor: 'carla.suporte',
    dias: 12,
    tag: 'documentation',
    aberta: false,
    corpo: '<p>Tentei rodar com o Node.js 16 e deu erro. Qual é a versão certa?</p>',
    comentarios: [
      { autor: 'ana.techlead', dias: 11, papel: 'Member', html: '<p>Precisa do Node.js 20 ou mais novo. Já coloquei no README. Obrigada por avisar!</p>' },
    ],
  },
];

const RUNS = [
  { id: 31, ok: true, titulo: 'Atualiza instruções de instalação', commit: 'a3f81c2', dias: 2, dur: '42s' },
  { id: 30, ok: true, titulo: 'Corrige erro quando o DNS não responde', commit: '7be04d9', dias: 3, dur: '44s' },
  { id: 29, ok: false, titulo: 'Testa o projeto a cada mudança', commit: 'c19e5a0', dias: 4, dur: '31s' },
];

const ASSETS = [
  { nome: 'monitor-rede-v1.4-win64.exe', tam: '14.2 MB', dica: 'Instalador para Windows. É só abrir e instalar.' },
  { nome: 'monitor-rede-v1.4.AppImage', tam: '15.8 MB', dica: 'Roda em quase todo Linux. Antes, marque o arquivo como executável.' },
  { nome: 'monitor-rede-v1.4_amd64.deb', tam: '12.1 MB', dica: 'Pacote para Ubuntu, Mint e Debian.' },
  { nome: 'Source code (zip)', fonte: true, dica: 'Este é o código-fonte, não o programa pronto.' },
  { nome: 'Source code (tar.gz)', fonte: true, dica: 'Este é o código-fonte, não o programa pronto.' },
];

const ha = (d) => (d === 0 ? 'agora mesmo' : d === 1 ? 'ontem' : d < 7 ? `há ${d} dias` : d < 14 ? 'há 1 semana' : 'há 2 semanas');
const dataDe = (d) =>
  new Date(Date.now() - d * 864e5).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

const CORES = { 'ana.techlead': '#8957e5', 'marcos.redes': '#1f6feb', 'carla.suporte': '#bf4b8a', [EU]: '#9a6700', [DONO]: '#238636' };
const avatar = (nome, cls = '') =>
  `<span class="gh-av ${nome === DONO ? 'org' : ''} ${cls}" style="background:${CORES[nome]}" aria-hidden="true">${nome[0].toUpperCase()}</span>`;

const btn = (acao, valor, cls, html, extra = '') =>
  `<button type="button" class="${cls}" data-gh="${acao}" data-v="${esc(valor)}" ${extra}>${html}</button>`;

const etiqueta = (t) => (t ? `<span class="gh-label ${ETIQUETAS[t]}">${t}</span>` : '');

/* Colore uma linha de código, já com o HTML escapado */
function pintar(linha, nome) {
  if (/\.md$|LICENSE/.test(nome)) return esc(linha) || ' ';
  if (/\.yml$|gitignore/.test(nome) && linha.trim().startsWith('#')) return `<i class="c">${esc(linha)}</i>`;
  if (/gitignore/.test(nome)) return esc(linha) || ' ';
  if (/\.yml$/.test(nome)) {
    const m = linha.match(/^(\s*(?:- )?)([\w-]+)(:.*)$/);
    return m ? `${m[1]}<i class="k">${esc(m[2])}</i>${esc(m[3])}` : esc(linha) || ' ';
  }
  const re = /(\/\/.*)|('[^']*'|"[^"]*")(\s*:)?|\b(import|from|export|async|function|const|await|return|new|true|false)\b|\b(\d+)\b/g;
  let fim = 0;
  let saida = '';
  for (const m of linha.matchAll(re)) {
    saida += esc(linha.slice(fim, m.index));
    if (m[1]) saida += `<i class="c">${esc(m[1])}</i>`;
    else if (m[2]) saida += `<i class="${m[3] ? 'k' : 's'}">${esc(m[2])}</i>${m[3] || ''}`;
    else if (m[4]) saida += `<i class="p">${m[4]}</i>`;
    else saida += `<i class="n">${m[5]}</i>`;
    fim = m.index + m[0].length;
  }
  return saida + esc(linha.slice(fim)) || ' ';
}

const DIFFS = ['src/ping.js', 'src/porta.js'].map((nome) => {
  const linhas = compararLinhas(ARQUIVOS[nome]?.txt, ARQUIVOS_PR[nome].txt);
  return { nome, linhas, mais: linhas.filter((l) => l.s === '+').length, menos: linhas.filter((l) => l.s === '-').length };
});
const MAIS = DIFFS.reduce((n, d) => n + d.mais, 0);
const MENOS = DIFFS.reduce((n, d) => n + d.menos, 0);

export function montarGithubSim() {
  const host = document.querySelector('[data-sim-github]');
  if (!host || host.dataset.montado) return;
  host.dataset.montado = '1';

  const st = {
    aba: 'code', // code | commits | issues | prs | actions | releases
    noFork: false,
    branch: 'main',
    pasta: '',
    arquivo: null,
    verFonte: false,
    menu: null, // branch | code
    proto: 'https',
    copiado: '',
    issue: null,
    novaIssue: false,
    issuesAbertas: true,
    pr: false,
    prsAbertos: true,
    prAba: 'conv', // conv | commits | files
    merge: 'aberto', // aberto | confirma | feito
    branchApagada: false,
    run: null,
    watch: false,
    star: false,
    forkado: false,
  };
  const issues = criarIssues();
  let rascunho = {};
  let proximoId = 16;
  let relogioAviso;

  host.innerHTML = '<div class="gh-dica" data-gh-dica></div><div class="gh-window"><div data-gh-tela></div><div class="gh-toast" role="status" hidden></div></div>';
  const elDica = host.querySelector('[data-gh-dica]');
  const elTela = host.querySelector('[data-gh-tela]');
  const elAviso = host.querySelector('.gh-toast');

  function avisar(msg) {
    clearTimeout(relogioAviso);
    elAviso.innerHTML = `${ico('check-circle-fill')}<span>${esc(msg)}</span>`;
    elAviso.hidden = false;
    relogioAviso = setTimeout(() => (elAviso.hidden = true), 7000);
  }

  const dono = () => (st.noFork ? EU : DONO);
  const mergeFeito = () => st.merge === 'feito';
  const temPr = () => st.branch === BRANCH_PR || (mergeFeito() && !st.noFork);
  const arquivos = () => (temPr() ? ARQUIVOS_PR : ARQUIVOS);
  const commits = () => [
    ...(st.branch === 'main' && mergeFeito() && !st.noFork ? [COMMIT_MERGE] : []),
    ...(temPr() ? COMMITS_PR : []),
    ...COMMITS,
  ];
  const branches = () => (st.noFork || st.branchApagada ? ['main'] : ['main', BRANCH_PR]);
  const urlClone = () =>
    st.proto === 'https' ? `https://github.com/${dono()}/${REPO}.git` : `git@github.com:${dono()}/${REPO}.git`;

  const runs = () => (mergeFeito() ? [{ id: 32, ok: true, titulo: COMMIT_MERGE.msg, commit: COMMIT_MERGE.h, dias: 0, dur: '43s' }, ...RUNS] : RUNS);

  /* ---------- Code ---------- */

  function menuBranch() {
    const lista = branches()
      .map((b) =>
        btn('branch', b, 'gh-menu-item', `${ico('check', b === st.branch ? '' : 'some')}<span>${esc(b)}</span>${b === 'main' ? '<span class="gh-pill">default</span>' : ''}`)
      )
      .join('');
    return `<div class="gh-pop esq"><div class="gh-pop-tit">Switch branches</div>${lista}</div>`;
  }

  function menuCode() {
    return `<div class="gh-pop dir gh-pop-code">
      <div class="gh-pop-tit">${ico('terminal')} Clone</div>
      <div class="gh-pop-corpo">
        <div class="gh-mini-abas">
          ${btn('proto', 'https', st.proto === 'https' ? 'on' : '', 'HTTPS')}
          ${btn('proto', 'ssh', st.proto === 'ssh' ? 'on' : '', 'SSH')}
        </div>
        <div class="gh-copia">
          <input readonly value="${esc(urlClone())}" aria-label="Endereço para clonar">
          ${btn('copiar', 'clone', 'gh-btn ico', ico(st.copiado === 'clone' ? 'check' : 'copy', st.copiado === 'clone' ? 'verde' : ''), 'aria-label="Copiar endereço"')}
        </div>
        <p class="gh-fraco">${st.proto === 'https' ? 'Clone using the web URL.' : 'Use a password-protected SSH key.'}</p>
      </div>
      ${btn('zip', '', 'gh-menu-item topo', `${ico('file-zip')}<span>Download ZIP</span>`)}
    </div>`;
  }

  function seletorBranch() {
    return `<div class="gh-ancora">${btn('menu', 'branch', 'gh-btn', `${ico('git-branch')}<span class="gh-corta">${esc(st.branch)}</span>${ico('triangle-down')}`, `aria-expanded="${st.menu === 'branch'}" aria-label="Trocar de branch, atual: ${esc(st.branch)}"`)}${st.menu === 'branch' ? menuBranch() : ''}</div>`;
  }

  function migalhas(caminho) {
    const partes = caminho.split('/');
    const itens = [btn('pasta', '', 'gh-link', REPO)];
    partes.forEach((p, i) => {
      const ate = partes.slice(0, i + 1).join('/');
      itens.push(i === partes.length - 1 ? `<strong>${esc(p)}</strong>` : btn('pasta', ate, 'gh-link', esc(p)));
    });
    return `<div class="gh-migalhas">${itens.join('<span class="gh-fraco">/</span>')}</div>`;
  }

  function linhasArquivos(busca = '') {
    const arqs = arquivos();
    const q = busca.trim().toLowerCase();
    const linha = (acao, caminho, nome, icone, info) => `
      <div class="gh-arq">
        ${btn(acao, caminho, 'gh-arq-nome', `${icone}<span>${esc(nome)}</span>`)}
        <span class="gh-arq-msg">${esc(info.msg)}</span>
        <span class="gh-arq-tempo">${ha(info.dias)}</span>
      </div>`;
    if (q) {
      const achados = Object.keys(arqs).filter((c) => c.toLowerCase().includes(q));
      return achados.length
        ? achados.map((c) => linha('arquivo', c, c, ico('file', 'fraco'), arqs[c])).join('')
        : '<div class="gh-vazio-mini">Nenhum arquivo com esse nome.</div>';
    }
    const base = st.pasta ? `${st.pasta}/` : '';
    const pastas = new Map();
    const soltos = [];
    for (const [c, info] of Object.entries(arqs)) {
      if (!c.startsWith(base)) continue;
      const resto = c.slice(base.length);
      if (resto.includes('/')) {
        const p = resto.split('/')[0];
        if (!pastas.has(p) || info.dias < pastas.get(p).dias) pastas.set(p, info);
      } else soltos.push([resto, info]);
    }
    const acima = st.pasta
      ? `<div class="gh-arq">${btn('pasta', st.pasta.split('/').slice(0, -1).join('/'), 'gh-arq-nome', `${ico('file-directory-fill', 'pasta')}<span>..</span>`, 'aria-label="Pasta de cima"')}</div>`
      : '';
    return (
      acima +
      [...pastas].map(([p, info]) => linha('pasta', base + p, p, ico('file-directory-fill', 'pasta'), info)).join('') +
      soltos.map(([n, info]) => linha('arquivo', base + n, n, ico('file', 'fraco'), info)).join('')
    );
  }

  const caixaArquivos = () => {
    const c = commits()[0];
    return `<div class="gh-caixa">
      <div class="gh-ultimo">
        ${avatar(c.autor)}<strong>${esc(c.autor)}</strong>
        <span class="gh-ultimo-msg">${esc(c.msg)}</span>
        <span class="gh-ultimo-fim">${ico('check', 'verde')}<span class="gh-mono gh-some-m">${c.h}</span><span>${ha(c.dias)}</span>
        ${btn('aba', 'commits', 'gh-link forte', `${ico('history')} ${commits().length} Commits`)}</span>
      </div>
      <div data-gh-lista>${linhasArquivos(rascunho.busca)}</div>
    </div>`;
  };

  const readmePronto = () => `
    <h2>monitor-rede</h2>
    <p>Ferramenta leve para testar DNS e portas da rede do escritório.</p>
    <h3>Só quero instalar (sem terminal)</h3>
    <p>Abra ${btn('aba', 'releases', 'gh-link sub', 'Releases')}, na coluna da direita, e baixe o instalador pronto:</p>
    <ul><li>Windows: <code>monitor-rede-v1.4-win64.exe</code></li><li>Linux: <code>monitor-rede-v1.4.AppImage</code></li></ul>
    <h3>Quero rodar pelo código-fonte</h3>
    <p>Precisa do Node.js 20 ou mais novo.</p>
    <pre>git clone https://github.com/equipe-ti/monitor-rede.git
cd monitor-rede
npm install
npm start</pre>`;

  function telaArquivo() {
    const arq = arquivos()[st.arquivo];
    const linhas = arq.txt.split('\n');
    const md = st.arquivo.endsWith('.md');
    const previa = md && !st.verFonte;
    const c = commits().find((x) => x.msg === arq.msg);
    return `
      <div class="gh-barra">${seletorBranch()}${migalhas(st.arquivo)}</div>
      <div class="gh-caixa gh-ultimo solta">${avatar(c.autor)}<strong>${esc(c.autor)}</strong><span class="gh-ultimo-msg">${esc(arq.msg)}</span><span class="gh-ultimo-fim"><span class="gh-mono gh-some-m">${c.h}</span><span>${ha(arq.dias)}</span></span></div>
      <div class="gh-caixa">
        <div class="gh-caixa-topo">
          <div class="gh-seg">
            ${md ? btn('fonte', '', previa ? 'on' : '', 'Preview', `aria-pressed="${previa}"`) : ''}
            ${btn('fonte', '1', previa ? '' : 'on', 'Code', `aria-pressed="${!previa}"`)}
          </div>
          <span class="gh-fraco gh-some-m">${linhas.length} lines · ${new TextEncoder().encode(arq.txt).length} Bytes</span>
          <span class="gh-empurra"></span>
          ${btn('copiar', 'arquivo', 'gh-btn ico', ico(st.copiado === 'arquivo' ? 'check' : 'copy', st.copiado === 'arquivo' ? 'verde' : ''), 'aria-label="Copiar o conteúdo do arquivo"')}
          ${btn('baixar-arquivo', st.arquivo, 'gh-btn ico', ico('download'), 'aria-label="Baixar este arquivo"')}
        </div>
        ${
          previa
            ? `<div class="gh-md">${readmePronto()}</div>`
            : `<div class="gh-codigo" tabindex="0" role="region" aria-label="Conteúdo de ${esc(st.arquivo)}">${linhas.map((l, i) => `<div data-n="${i + 1}">${pintar(l, st.arquivo)}</div>`).join('')}</div>`
        }
      </div>`;
  }

  function telaCode() {
    if (st.arquivo) return telaArquivo();
    if (st.pasta) return `<div class="gh-barra">${seletorBranch()}${migalhas(st.pasta)}</div>${caixaArquivos()}`;

    const nb = branches().length;
    let faixa = '';
    if (st.noFork) faixa = `<div class="gh-caixa gh-faixa">This branch is up to date with <code>${DONO}/${REPO}:main</code>.</div>`;
    else if (st.branch === BRANCH_PR)
      faixa = `<div class="gh-caixa gh-faixa">${mergeFeito() ? 'This branch was merged into <code>main</code>.' : `This branch is <strong>2 commits ahead of</strong> <code>main</code>.<span class="gh-empurra"></span>${btn('ver-pr', '', 'gh-btn', `${ico('git-pull-request', 'verde')} #15`, 'aria-label="Ver o pull request 15"')}`}</div>`;

    return `<div class="gh-duas">
      <div class="gh-col">
        <div class="gh-barra">
          ${seletorBranch()}
          <span class="gh-fraco gh-some-m gh-conta">${ico('git-branch')} <strong>${nb}</strong> ${nb > 1 ? 'Branches' : 'Branch'}</span>
          <span class="gh-empurra"></span>
          <label class="gh-busca">${ico('search')}<input data-rascunho="busca" type="search" placeholder="Go to file" aria-label="Procurar arquivo pelo nome"></label>
          <div class="gh-ancora">${btn('menu', 'code', 'gh-btn verde', `${ico('code')} Code ${ico('triangle-down')}`, `aria-expanded="${st.menu === 'code'}"`)}${st.menu === 'code' ? menuCode() : ''}</div>
        </div>
        ${faixa}
        ${caixaArquivos()}
        <div class="gh-caixa">
          <div class="gh-readme-topo"><span>${ico('book')} README</span>${btn('arquivo', 'LICENSE', '', `${ico('law')} MIT license`)}</div>
          <div class="gh-md">${readmePronto()}</div>
        </div>
      </div>
      <aside class="gh-lado">
        <section>
          <h3>About</h3>
          <p>Ferramenta de rede da equipe de TI para testar DNS e portas.</p>
          <div class="gh-topicos"><span>redes</span><span>dns</span><span>suporte</span><span>nodejs</span></div>
          <ul>
            <li>${ico('book')} Readme</li>
            <li>${ico('law')} MIT license</li>
            <li>${ico('star')} <strong>${st.noFork ? 0 : 128 + st.star}</strong> stars</li>
            <li>${ico('eye')} <strong>${st.noFork ? 0 : 6 + st.watch}</strong> watching</li>
            <li>${ico('repo-forked')} <strong>${st.noFork ? 0 : 19 + st.forkado}</strong> forks</li>
          </ul>
        </section>
        <section>
          <h3>Releases ${st.noFork ? '' : '<span class="gh-num">1</span>'}</h3>
          ${
            st.noFork
              ? '<p class="gh-fraco">No releases published</p>'
              : btn('aba', 'releases', 'gh-lado-rel', `${ico('tag', 'verde')}<span><strong>v1.4.0</strong> <span class="gh-pill verde">Latest</span><small>${ha(3)}</small></span>`)
          }
        </section>
        <section>
          <h3>Contributors <span class="gh-num">2</span></h3>
          <div class="gh-gente">${avatar('ana.techlead', 'g')}${avatar('marcos.redes', 'g')}</div>
        </section>
        <section>
          <h3>Languages</h3>
          <div class="gh-ling"></div>
          <p class="gh-ling-leg"><b></b><strong>JavaScript</strong> 100.0%</p>
        </section>
      </aside>
    </div>`;
  }

  const listaCommits = (lista) => {
    const grupos = new Map();
    lista.forEach((c) => grupos.set(c.dias, [...(grupos.get(c.dias) || []), c]));
    return [...grupos]
      .map(
        ([d, cs]) => `<div class="gh-dia">${ico('git-commit')} Commits on ${dataDe(d)}</div>
        <div class="gh-caixa">${cs
          .map(
            (c) => `<div class="gh-commit"><div><strong>${esc(c.msg)}</strong><span class="gh-fraco">${avatar(c.autor, 'p')} ${esc(c.autor)} · ${ha(c.dias)} ${ico('check', 'verde')}</span></div><span class="gh-mono gh-fraco">${c.h}</span></div>`
          )
          .join('')}</div>`
      )
      .join('');
  };

  const telaCommits = () => `<h2 class="gh-tit">Commits</h2><div class="gh-barra">${seletorBranch()}</div>${listaCommits(commits())}`;

  /* ---------- Issues ---------- */

  const comentario = (c) => `
    <div class="gh-coment">
      ${avatar(c.autor, 'g')}
      <div class="gh-caixa">
        <div class="gh-coment-topo"><strong>${esc(c.autor)}</strong> <span>${c.verbo || 'comentou'} ${ha(c.dias)}</span><span class="gh-empurra"></span>${c.papel ? `<span class="gh-pill">${c.papel}</span>` : ''}</div>
        <div class="gh-md">${c.html}</div>
      </div>
    </div>`;

  const evento = (icone, cls, html) => `<div class="gh-evento"><span class="${cls}">${ico(icone)}</span><div>${html}</div></div>`;

  const caixaComentar = (chave, extra = '') => `
    <div class="gh-coment">
      ${avatar(EU, 'g')}
      <div class="gh-escreve">
        <label for="gh-txt-${chave}">Add a comment</label>
        <textarea id="gh-txt-${chave}" data-rascunho="${chave}" rows="4" placeholder="Escreva um comentário de teste"></textarea>
        <div class="gh-acoes">${extra}${btn('comentar', chave, 'gh-btn verde', 'Comment')}</div>
      </div>
    </div>`;

  function vazio(icone, titulo, texto) {
    return `<div class="gh-caixa gh-vazio">${ico(icone)}<h3>${titulo}</h3><p>${texto}</p></div>`;
  }

  const abertosFechados = (acao, abertas, na, nf, icAberto, icFechado) => `
    <div class="gh-caixa-topo gh-estado">
      ${btn(acao, '1', abertas ? 'on' : '', `${ico(icAberto)} Open <span class="gh-num">${na}</span>`, `aria-pressed="${abertas}"`)}
      ${btn(acao, '', abertas ? '' : 'on', `${ico(icFechado)} Closed <span class="gh-num">${nf}</span>`, `aria-pressed="${!abertas}"`)}
    </div>`;

  function telaIssues() {
    if (st.novaIssue)
      return `<h2 class="gh-tit">Create new issue</h2>
        <div class="gh-coment">
          ${avatar(EU, 'g')}
          <div class="gh-escreve">
            <label for="gh-ni-t">Add a title <span class="gh-verm">*</span></label>
            <input id="gh-ni-t" data-rascunho="tituloIssue" maxlength="120" placeholder="Diga em uma frase o que aconteceu">
            <label for="gh-ni-d">Add a description</label>
            <textarea id="gh-ni-d" data-rascunho="corpoIssue" rows="9" placeholder="O que aconteceu, passos para repetir, o que você esperava, sistema e versão"></textarea>
            <div class="gh-acoes">${btn('aba', 'issues', 'gh-btn', 'Cancel')}${btn('criar-issue', '', 'gh-btn verde', 'Create')}</div>
          </div>
        </div>`;

    if (st.issue) {
      const it = issues.find((x) => x.id === st.issue);
      return `
        <h2 class="gh-tit">${esc(it.titulo)} <span>#${it.id}</span></h2>
        <div class="gh-sub"><span class="gh-selo ${it.aberta ? 'aberto' : 'roxo'}">${ico(it.aberta ? 'issue-opened' : 'issue-closed')} ${it.aberta ? 'Open' : 'Closed'}</span></div>
        <div class="gh-duas linha">
          <div class="gh-conversa">
            ${comentario({ autor: it.autor, dias: it.dias, verbo: 'abriu', html: it.corpo })}
            ${it.comentarios.map(comentario).join('')}
            ${!it.aberta ? evento('issue-closed', 'roxo', it.porPr ? 'Fechada automaticamente pelo merge do pull request <strong>#15</strong>' : `<strong>${esc(it.fechou || 'ana.techlead')}</strong> fechou como concluída`) : ''}
            ${caixaComentar(`i${it.id}`, it.autor === EU && it.aberta ? btn('fechar-issue', it.id, 'gh-btn', `${ico('issue-closed', 'roxo')} Close issue`) : '')}
          </div>
          <aside class="gh-lado">
            <section><h3>Assignees</h3>${it.id === 12 ? `<p>${avatar('marcos.redes', 'p')} marcos.redes</p>` : '<p class="gh-fraco">No one assigned</p>'}</section>
            <section><h3>Labels</h3>${etiqueta(it.tag) || '<p class="gh-fraco">None yet</p>'}</section>
            ${it.id === 12 ? `<section><h3>Development</h3>${btn('ver-pr', '', 'gh-link', `${ico(mergeFeito() ? 'git-merge' : 'git-pull-request', mergeFeito() ? 'roxo' : 'verde')} Teste da porta 445 #15`)}</section>` : ''}
          </aside>
        </div>`;
    }

    const na = issues.filter((i) => i.aberta).length;
    const lista = issues.filter((i) => i.aberta === st.issuesAbertas);
    return `
      <div class="gh-barra"><h2 class="gh-tit">Issues</h2><span class="gh-empurra"></span>${btn('nova-issue', '', 'gh-btn verde', 'New issue')}</div>
      <div class="gh-caixa">
        ${abertosFechados('issues-estado', st.issuesAbertas, na, issues.length - na, 'issue-opened', 'check')}
        ${lista
          .map(
            (it) => `<div class="gh-item">
              ${ico(it.aberta ? 'issue-opened' : 'issue-closed', it.aberta ? 'verde' : 'roxo')}
              <div>${btn('issue', it.id, 'gh-item-tit', esc(it.titulo))} ${etiqueta(it.tag)}
              <small>#${it.id} · ${esc(it.autor)} abriu ${ha(it.dias)}</small></div>
              ${it.comentarios.length ? `<span class="gh-fraco">${ico('comment')} ${it.comentarios.length}</span>` : ''}
            </div>`
          )
          .join('')}
      </div>`;
  }

  /* ---------- Pull requests ---------- */

  function caixaMerge() {
    if (mergeFeito())
      return `<div class="gh-merge feito"><span class="gh-merge-ic">${ico('git-merge')}</span><div class="gh-caixa"><div class="gh-merge-l"><div><strong>Pull request successfully merged and closed</strong><p>${st.branchApagada ? `A branch <code>${BRANCH_PR}</code> foi apagada.` : `Você já pode apagar a branch <code>${BRANCH_PR}</code>.`}</p></div>${st.branchApagada ? '' : btn('apagar-branch', '', 'gh-btn', 'Delete branch')}</div></div></div>`;
    const linha = (t, d) => `<div class="gh-merge-l">${ico('check-circle-fill', 'verde')}<div><strong>${t}</strong><p>${d}</p></div></div>`;
    return `<div class="gh-merge"><span class="gh-merge-ic">${ico('git-merge')}</span><div class="gh-caixa">
      ${linha('Changes approved', '1 approving review')}
      ${linha('All checks have passed', '1 successful check')}
      ${linha('No conflicts with base branch', 'Merging can be performed automatically.')}
      <div class="gh-merge-l fundo">${
        st.merge === 'confirma'
          ? `${btn('merge-ok', '', 'gh-btn verde', 'Confirm merge')}${btn('merge-nao', '', 'gh-btn', 'Cancel')}`
          : btn('merge', '', 'gh-btn verde', 'Merge pull request')
      }</div>
    </div></div>`;
  }

  function telaPrs() {
    if (st.noFork) return vazio('git-pull-request', 'Welcome to pull requests!', 'Nenhum pull request na sua cópia.');
    const feito = mergeFeito();
    if (!st.pr) {
      const mostra = st.prsAbertos !== feito;
      return `
        <h2 class="gh-tit">Pull requests</h2>
        <div class="gh-caixa">
          ${abertosFechados('prs-estado', st.prsAbertos, feito ? 0 : 1, feito ? 1 : 0, 'git-pull-request', 'check')}
          ${
            mostra
              ? `<div class="gh-item">${ico(feito ? 'git-merge' : 'git-pull-request', feito ? 'roxo' : 'verde')}<div>${btn('ver-pr', '', 'gh-item-tit', 'Adiciona teste da porta 445 (SMB)')} ${ico('check', 'verde')} ${etiqueta('enhancement')}<small>#15 · marcos.redes abriu ontem · Approved</small></div><span class="gh-fraco">${ico('comment')} 1</span></div>`
              : `<div class="gh-vazio-mini">${st.prsAbertos ? 'Nenhum pull request aberto.' : 'Nenhum pull request fechado.'}</div>`
          }
        </div>`;
    }

    const aba = (id, icone, nome, n) =>
      btn('pr-aba', id, st.prAba === id ? 'on' : '', `${ico(icone)} ${nome} <span class="gh-num">${n}</span>`, `aria-current="${st.prAba === id}"`);
    let corpo;
    if (st.prAba === 'commits') corpo = listaCommits(COMMITS_PR);
    else if (st.prAba === 'files')
      corpo = DIFFS.map(
        (d) => `<div class="gh-caixa">
          <div class="gh-caixa-topo gh-mono"><span class="gh-corta">${d.nome}</span><span class="gh-empurra"></span><span class="verde">+${d.mais}</span><span class="gh-verm">−${d.menos}</span></div>
          <div class="gh-diff" tabindex="0" role="region" aria-label="Mudanças em ${d.nome}">${d.linhas
            .map((l) => `<div class="${l.s === '+' ? 'mais' : l.s === '-' ? 'menos' : ''}"><span>${l.a}</span><span>${l.b}</span><b>${l.s}</b><code>${pintar(l.txt, d.nome)}</code></div>`)
            .join('')}</div>
        </div>`
      ).join('');
    else
      corpo = `<div class="gh-duas linha"><div class="gh-conversa">
        ${comentario({
          autor: 'marcos.redes',
          dias: 1,
          verbo: 'abriu',
          papel: 'Member',
          html: `<h4>O que mudou</h4><p>O programa agora também testa a porta <code>TCP/445</code> (SMB) e desiste depois de 1,5 segundo.</p>
            <h4>Como testei</h4><ul class="gh-tarefas"><li>${ico('check')} Windows 11 apontando para <code>SRV-ARQ01</code></li><li>${ico('check')} Ubuntu 24.04</li><li>${ico('check')} <code>npm test</code> passou</li></ul>
            <p>Closes ${btn('issue', 12, 'gh-link sub', '#12')}</p>`,
        })}
        ${evento('git-commit', '', `<strong>marcos.redes</strong> enviou 2 commits`)}
        ${evento('check', 'aprovado', `<strong>ana.techlead</strong> aprovou as mudanças`)}
        ${comentario({ autor: 'ana.techlead', dias: 1, papel: 'Member', html: '<p>Código limpo, e o tempo limite evita travar quando o firewall bloqueia a 445. Pode fazer o merge!</p>' })}
        ${feito ? evento('git-merge', 'roxo', `<strong>${EU}</strong> juntou os commits em <code>main</code>`) : ''}
        ${caixaMerge()}
        </div><aside class="gh-lado">
          <section><h3>Reviewers</h3><p>${avatar('ana.techlead', 'p')} ana.techlead ${ico('check', 'verde')}</p></section>
          <section><h3>Assignees</h3><p>${avatar('marcos.redes', 'p')} marcos.redes</p></section>
          <section><h3>Labels</h3>${etiqueta('enhancement')}</section>
        </aside></div>`;

    return `
      <h2 class="gh-tit">Adiciona teste da porta 445 (SMB) <span>#15</span></h2>
      <div class="gh-sub"><span class="gh-selo ${feito ? 'roxo' : 'aberto'}">${ico(feito ? 'git-merge' : 'git-pull-request')} ${feito ? 'Merged' : 'Open'}</span>
        <span class="gh-fraco"><strong>${feito ? EU : 'marcos.redes'}</strong> ${feito ? 'merged' : 'wants to merge'} 2 commits into <code class="ref">main</code> from <code class="ref">${BRANCH_PR}</code></span></div>
      <div class="gh-pr-abas">${aba('conv', 'comment', 'Conversation', 1)}${aba('commits', 'git-commit', 'Commits', 2)}${aba('files', 'file', 'Files changed', DIFFS.length)}<span class="gh-empurra"></span><span class="gh-placar"><span class="verde">+${MAIS}</span> <span class="gh-verm">−${MENOS}</span></span></div>
      ${corpo}`;
  }

  /* ---------- Actions e Releases ---------- */

  function telaActions() {
    if (st.noFork) return vazio('play', 'Workflows aren’t being run on this forked repository', 'Em uma cópia, o GitHub deixa as automações desligadas até você ativar.');
    const icRun = (ok) => ico(ok ? 'check-circle-fill' : 'x-circle-fill', ok ? 'verde' : 'verm');
    if (st.run) {
      const r = runs().find((x) => x.id === st.run);
      const passo = (ok, nome, tempo, log) =>
        `<details ${ok === false ? 'open' : ''}><summary>${ok === null ? ico('x', 'fraco') : icRun(ok)}<span>${nome}</span><span class="gh-empurra"></span><small>${tempo}</small></summary><pre>${esc(log)}</pre></details>`;
      return `
        <div class="gh-barra">${btn('aba', 'actions', 'gh-link', '← Build & Test')}</div>
        <h2 class="gh-tit">${icRun(r.ok)} ${esc(r.titulo)} <span>#${r.id}</span></h2>
        <div class="gh-caixa gh-resumo"><div><small>Triggered via push</small>${avatar('ana.techlead', 'p')} ${ha(r.dias)}</div><div><small>Status</small><strong>${r.ok ? 'Success' : 'Failure'}</strong></div><div><small>Total duration</small><strong>${r.dur}</strong></div></div>
        <div class="gh-caixa gh-log"><div class="gh-caixa-topo"><strong>test</strong></div>
          ${passo(true, 'Set up job', '2s', 'Preparando uma máquina Linux limpa...')}
          ${passo(true, 'Run actions/checkout@v4', '1s', `Baixando o código do commit ${r.commit}...`)}
          ${passo(true, 'Run actions/setup-node@v4', '4s', 'Node.js 22 instalado.')}
          ${passo(true, 'Run npm install', '2s', 'up to date, audited 1 package in 1s')}
          ${
            r.ok
              ? passo(true, 'Run npm test', '9s', '✔ encontra o IP do localhost (6.1ms)\nℹ tests 1\nℹ pass 1\nℹ fail 0')
              : passo(false, 'Run npm test', '9s', '✖ encontra o IP do localhost (5.4ms)\n  Error: getaddrinfo ENOTFOUND localhst\nℹ tests 1\nℹ pass 0\nℹ fail 1\nError: Process completed with exit code 1.')
          }
        </div>`;
    }
    return `<h2 class="gh-tit">Build &amp; Test</h2><p class="gh-fraco">build.yml</p>
      <div class="gh-caixa"><div class="gh-caixa-topo"><strong>${runs().length} workflow runs</strong></div>
      ${runs().map(
        (r) => `<div class="gh-item">${icRun(r.ok)}<div>${btn('run', r.id, 'gh-item-tit', esc(r.titulo))}<small><strong>Build &amp; Test</strong> #${r.id}: Commit ${r.commit}</small></div><span class="gh-pill azul gh-some-m">main</span><span class="gh-fraco gh-run-t">${ha(r.dias)}<br>${r.dur}</span></div>`
      ).join('')}</div>`;
  }

  const telaReleases = () => `
    <div class="gh-barra">${btn('aba', 'code', 'gh-link', REPO)}<span class="gh-fraco">/</span><strong>Releases</strong></div>
    <div class="gh-caixa gh-release">
      <h2 class="gh-tit">v1.4.0 <span class="gh-pill verde">Latest</span></h2>
      <p class="gh-fraco gh-rel-meta">${avatar('ana.techlead', 'p')} ana.techlead lançou ${ha(3)} <span>${ico('tag')} v1.4.0</span> <span class="gh-mono">${ico('git-commit')} 7be04d9</span></p>
      <div class="gh-md"><h3>Novidades</h3><ul><li>Instaladores prontos para Windows e Linux</li><li>Comando <code>npm start</code> para quem roda pelo código</li></ul></div>
      <h3 class="gh-assets-tit">Assets <span class="gh-num">${ASSETS.length}</span></h3>
      <div class="gh-caixa">${ASSETS.map(
        (a, i) => `<div class="gh-asset">${ico(a.fonte ? 'file-zip' : 'package', 'fraco')}${btn('asset', i, 'gh-link', esc(a.nome))}<span class="gh-empurra"></span><small>${a.tam || ''}</small><small class="gh-some-m">${ha(3)}</small></div>`
      ).join('')}</div>
    </div>`;

  /* ---------- Tela inteira ---------- */

  function dica() {
    if (st.noFork) return ['Seu fork', 'Esta é a sua cópia do projeto. Você pode mudar tudo aqui sem mexer no original.'];
    if (st.arquivo) return ['Arquivo', 'Aqui você lê o arquivo sem baixar nada. Clique no nome do projeto para voltar.'];
    if (st.aba === 'code' && st.branch === BRANCH_PR) return ['Branch', 'Você está vendo uma versão paralela do projeto. A oficial fica na main.'];
    if (st.aba === 'issues' && st.novaIssue) return ['Nova issue', 'Conte o que aconteceu, como repetir o erro e qual é o seu sistema.'];
    if (st.aba === 'prs' && st.pr)
      return ['Pull request', mergeFeito() ? 'As mudanças entraram na main e a issue #12 foi fechada junto.' : 'Veja o que mudou em Files changed. Depois, faça o merge para juntar na main.'];
    if (st.aba === 'actions' && st.run) return ['Execução', 'Cada linha é um passo do robô. Clique para abrir o registro.'];
    return {
      code: ['Code', 'Pastas e arquivos do projeto. O README, logo abaixo, é o manual.'],
      commits: ['Commits', 'O histórico do projeto: quem mudou, o que mudou e quando.'],
      issues: ['Issues', 'Lista de problemas e sugestões. Antes de abrir uma nova, veja se já existe.'],
      prs: ['Pull requests', 'Pedidos para juntar mudanças no projeto. Clique em um para revisar.'],
      actions: ['Actions', 'Robôs que testam o projeto a cada mudança. Abra o que falhou para ver o motivo.'],
      releases: ['Releases', 'Só quer usar o programa? Baixe aqui o arquivo do seu sistema.'],
    }[st.aba];
  }

  const TELAS = { code: telaCode, commits: telaCommits, issues: telaIssues, prs: telaPrs, actions: telaActions, releases: telaReleases };

  function guardarRascunho() {
    elTela.querySelectorAll('[data-rascunho]').forEach((c) => (rascunho[c.dataset.rascunho] = c.value));
  }

  function render() {
    guardarRascunho();
    const foco = elTela.contains(document.activeElement) ? document.activeElement : null;
    const abaAtiva = ['commits', 'releases'].includes(st.aba) ? 'code' : st.aba;
    const nIssues = issues.filter((i) => i.aberta).length;
    const aba = (id, icone, nome, n) =>
      btn('aba', id, abaAtiva === id ? 'on' : '', `${ico(icone)}<span>${nome}</span>${n ? `<span class="gh-num">${n}</span>` : ''}`, abaAtiva === id ? 'aria-current="page"' : '');
    const [t, d] = dica();
    elDica.innerHTML = `<strong>${t}</strong><span>${d}</span>`;
    const rolagem = elTela.querySelector('.gh-abas')?.scrollLeft || 0;

    elTela.innerHTML = `
      <header class="gh-topo">
        <svg class="gh-octo" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${OCTOCAT}"/></svg>
        <span class="gh-caminho"><span>${dono()}</span><i>/</i>${btn('aba', 'code', '', REPO)}</span>
        <span class="gh-empurra"></span>${avatar(EU, 'g')}
      </header>
      <nav class="gh-abas" aria-label="Abas do repositório">
        ${aba('code', 'code', 'Code')}
        ${st.noFork ? '' : aba('issues', 'issue-opened', 'Issues', nIssues)}
        ${aba('prs', 'git-pull-request', 'Pull requests', st.noFork || mergeFeito() ? 0 : 1)}
        ${aba('actions', 'play', 'Actions')}
      </nav>
      <div class="gh-repo">
        <div class="gh-repo-nome">${avatar(dono(), 'g')}<div><strong>${REPO}</strong> <span class="gh-pill">Public</span>${st.noFork ? `<small>forked from ${btn('voltar-original', '', 'gh-link', `${DONO}/${REPO}`)}</small>` : ''}</div></div>
        ${
          st.noFork
            ? ''
            : `<div class="gh-repo-btns">
          ${btn('watch', '', 'gh-btn', `${ico('eye')} ${st.watch ? 'Unwatch' : 'Watch'} <span class="gh-num">${6 + st.watch}</span>`, `aria-pressed="${st.watch}"`)}
          ${btn('fork', '', 'gh-btn', `${ico('repo-forked')} Fork <span class="gh-num">${19 + st.forkado}</span>`)}
          ${btn('star', '', 'gh-btn', `${ico(st.star ? 'star-fill' : 'star', st.star ? 'ouro' : '')} ${st.star ? 'Starred' : 'Star'} <span class="gh-num">${128 + st.star}</span>`, `aria-pressed="${st.star}"`)}
        </div>`
        }
      </div>
      <div class="gh-content" tabindex="-1">${TELAS[st.aba]()}</div>`;

    elTela.querySelectorAll('[data-rascunho]').forEach((c) => (c.value = rascunho[c.dataset.rascunho] || ''));
    elTela.querySelector('.gh-abas').scrollLeft = rolagem;
    if (foco) {
      const igual = [...elTela.querySelectorAll('[data-gh]')].find((b) => b.dataset.gh === foco.dataset.gh && b.dataset.v === foco.dataset.v);
      (igual || elTela.querySelector('.gh-content')).focus({ preventScroll: true });
    }
  }

  function irPara(mudanca) {
    guardarRascunho();
    rascunho.busca = '';
    const busca = elTela.querySelector('[data-rascunho="busca"]');
    if (busca) busca.value = '';
    Object.assign(st, { pasta: '', arquivo: null, verFonte: false, menu: null, copiado: '', issue: null, novaIssue: false, pr: false, run: null }, mudanca);
    elAviso.hidden = true;
    render();
    if (host.getBoundingClientRect().top < 0) host.scrollIntoView({ block: 'start' });
  }

  function copiar(texto, qual, msg) {
    st.copiado = qual;
    navigator.clipboard?.writeText(texto).catch(() => {});
    avisar(msg);
    render();
  }

  const ACOES = {
    aba: (v) => irPara({ aba: v }),
    menu: (v) => { st.menu = st.menu === v ? null : v; st.copiado = ''; render(); },
    branch: (v) => {
      const some = v === 'main' && !mergeFeito() && st.arquivo && !ARQUIVOS[st.arquivo];
      Object.assign(st, { branch: v, menu: null, copiado: '', arquivo: some ? null : st.arquivo });
      render();
    },
    pasta: (v) => irPara({ aba: 'code', pasta: v }),
    arquivo: (v) => irPara({ aba: 'code', arquivo: v }),
    fonte: (v) => { st.verFonte = !!v; render(); },
    proto: (v) => { st.proto = v; st.copiado = ''; render(); },
    copiar: (v) =>
      v === 'clone'
        ? copiar(urlClone(), v, 'Endereço copiado. No terminal, digite git clone e cole o endereço.')
        : copiar(arquivos()[st.arquivo].txt, v, 'Conteúdo do arquivo copiado.'),
    zip: () => { st.menu = null; render(); avisar('Download simulado. O ZIP traz só o código-fonte. O programa pronto fica em Releases.'); },
    'baixar-arquivo': (v) => avisar(`Download simulado de ${v.split('/').pop()}. Este botão baixa só este arquivo.`),
    asset: (v) => avisar(`Download simulado. ${ASSETS[v].dica}`),
    issue: (v) => irPara({ aba: 'issues', issue: Number(v) }),
    'issues-estado': (v) => { st.issuesAbertas = !!v; render(); },
    'nova-issue': () => { irPara({ novaIssue: true }); elTela.querySelector('#gh-ni-t').focus(); },
    'criar-issue': () => {
      guardarRascunho();
      const titulo = (rascunho.tituloIssue || '').trim();
      if (!titulo) {
        avisar('Escreva um título antes de criar a issue.');
        elTela.querySelector('#gh-ni-t').focus();
        return;
      }
      const texto = (rascunho.corpoIssue || '').trim();
      const id = proximoId++;
      issues.unshift({ id, titulo, autor: EU, dias: 0, aberta: true, comentarios: [], corpo: `<p class="gh-livre">${esc(texto || 'No description provided.')}</p>` });
      st.issuesAbertas = true;
      irPara({ issue: id });
      limpar('tituloIssue', 'corpoIssue');
      avisar(`Issue #${id} criada. Ela só existe aqui no simulador.`);
    },
    comentar: (chave) => {
      guardarRascunho();
      const texto = (rascunho[chave] || '').trim();
      if (!texto) {
        avisar('Escreva algo antes de comentar.');
        elTela.querySelector(`[data-rascunho="${chave}"]`).focus();
        return;
      }
      issues.find((i) => `i${i.id}` === chave).comentarios.push({ autor: EU, dias: 0, html: `<p class="gh-livre">${esc(texto)}</p>` });
      elTela.querySelector(`[data-rascunho="${chave}"]`).value = '';
      render();
    },
    'fechar-issue': (v) => { Object.assign(issues.find((i) => i.id === Number(v)), { aberta: false, fechou: EU }); render(); },
    'ver-pr': () => irPara({ aba: 'prs', pr: true, prAba: 'conv' }),
    'prs-estado': (v) => { st.prsAbertos = !!v; render(); },
    'pr-aba': (v) => { st.prAba = v; render(); },
    merge: () => { st.merge = 'confirma'; render(); elTela.querySelector('[data-gh="merge-ok"]').focus({ preventScroll: true }); },
    'merge-nao': () => { st.merge = 'aberto'; render(); },
    'merge-ok': () => {
      st.merge = 'feito';
      Object.assign(issues.find((i) => i.id === 12), { aberta: false, porPr: true });
      render();
      avisar('Merge feito. O código novo já está na main, e a issue #12 fechou sozinha.');
    },
    'apagar-branch': () => {
      st.branchApagada = true;
      st.branch = 'main';
      render();
      avisar('Branch apagada. Os commits dela continuam guardados na main.');
    },
    run: (v) => irPara({ aba: 'actions', run: Number(v) }),
    watch: () => { st.watch = !st.watch; render(); avisar(st.watch ? 'Você vai receber avisos sobre este projeto.' : 'Você não recebe mais avisos deste projeto.'); },
    star: () => { st.star = !st.star; render(); avisar(st.star ? 'Projeto salvo nos seus favoritos.' : 'Projeto tirado dos seus favoritos.'); },
    fork: () => {
      const novo = !st.forkado;
      st.forkado = true;
      irPara({ aba: 'code', noFork: true, branch: 'main' });
      avisar(novo ? 'Fork criado. Agora existe uma cópia do projeto na sua conta.' : 'Você já tem um fork deste projeto. Abri a sua cópia.');
    },
    'voltar-original': () => irPara({ aba: 'code', noFork: false, branch: 'main' }),
  };

  function limpar(...chaves) {
    chaves.forEach((c) => delete rascunho[c]);
  }

  host.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-gh]');
    if (b) ACOES[b.dataset.gh](b.dataset.v);
    else if (st.menu && !ev.target.closest('.gh-pop')) { st.menu = null; render(); }
  });
  document.addEventListener('click', (ev) => {
    // o clique pode ter sido em um botão que o render já trocou, por isso o composedPath
    if (st.menu && !ev.composedPath().includes(host)) { st.menu = null; render(); }
  });
  host.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !st.menu) return;
    const qual = st.menu;
    st.menu = null;
    render();
    elTela.querySelector(`[data-gh="menu"][data-v="${qual}"]`)?.focus();
  });
  host.addEventListener('input', (ev) => {
    if (ev.target.dataset.rascunho === 'busca') elTela.querySelector('[data-gh-lista]').innerHTML = linhasArquivos(ev.target.value);
  });

  render();
}
