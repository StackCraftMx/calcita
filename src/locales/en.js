// Textos del paquete en inglés. Cada proyecto puede cambiar cualquiera con `texts` o `translate` de ToolkitProvider, con
// la misma forma: namespace, llaves anidadas, {{variable}} y plurales _one / _other.
export default Object.freeze({
    "table": {
        "search": {
            "placeholder": "Search within these results…"
        },
        "count": {
            "records_one": "{{total}} record",
            "records_other": "{{total}} records",
            "capped": "more than {{total}} records",
            "cappedTag": "approximate total",
            "cappedTooltip": "There may be more records. Add a filter to see them all."
        },
        "empty": {
            "default": "No records",
            "filtered": "No record matches the filters you set.",
            "clearFilters": "Remove filters"
        },
        "chips": {
            "applied_one": "{{count}} filter applied",
            "applied_other": "{{count}} filters applied",
            "clearAll": "Clear all"
        },
        "columnFilter": {
            "tooltip": "Filter all records",
            "activeTooltip_one": "{{count}} filter on this column",
            "activeTooltip_other": "{{count}} filters on this column",
            "clear": "Clear this column",
            "contains": "Contains"
        },
        "options": {
            "searchPlaceholder": "Search option…",
            "empty": "No values in this result",
            "noMatch": "No option matches “{{text}}”"
        },
        "sort": {
            "tooltip": "Sort by this column",
            "ascending": "ascending order",
            "descending": "descending order",
            "clear": "Remove sorting"
        },
        "selection": {
            "count_one": "{{total}} selected",
            "count_other": "{{total}} selected",
            "allMatching": "All {{total}} matching are selected",
            "allMatchingCapped": "All matching are selected",
            "pageSelected_one": "The only row on this page is selected.",
            "pageSelected_other": "The {{count}} on this page are selected.",
            "selectAllMatching": "Select all {{total}} matching",
            "selectAllMatchingCapped": "Select all matching",
            "onlyThisPage": "Select only this page",
            "clear": "Clear selection",
            "summaryLabel": "The selection",
            "actionsLabel": "Actions for the selected"
        },
        "goToPage": {
            "page": "Page",
            "of_one": "of {{total}}",
            "of_other": "of {{total}}",
            "ariaLabel": "Go to page"
        },
        "pagination": {
            "rowsPerPage": "Rows per page:",
            "displayedRows": "{{from}}–{{to}} of {{total}}",
            "displayedRowsWithoutTotal": "{{from}}–{{to}} of more than {{to}}",
            "first": "Go to first page",
            "last": "Go to last page",
            "next": "Go to next page",
            "previous": "Go to previous page"
        },
        "quickFilters": {
            "all": "All",
            "countAriaLabel": "{{count}} records"
        },
        "views": {
            "label": "How to see the list",
            "table": "Table",
            "cards": "Cards"
        },
        "cards": {
            "label": "The records as cards",
            "pagination": {
                "page": "Page {{page}}",
                "first": "First page",
                "last": "Last page",
                "next": "Next page",
                "previous": "Previous page",
                "start-ellipsis": "Earlier pages",
                "end-ellipsis": "Later pages"
            }
        },
        "cells": {
            "empty": "—"
        },
        "detail": {
            "tooltip": "View details",
            "ariaLabel": "View the details of this record"
        },
        "error": {
            "generic": "We couldn't load the table."
        },
        "dateRange": {
            "label": "Custom",
            "title": "Date range",
            "from": "From",
            "to": "To",
            "fromHelp": "From the start of that day",
            "toHelp": "Until the end of that day",
            "invalid": "“To” can’t be before “From”",
            "beforeMin": "It cannot be before {{date}}.",
            "afterMax": "It cannot be after {{date}}.",
            "summary": "{{from}} – {{to}}",
            "today": "today",
            "clear": "Remove",
            "apply": "Apply"
        },
        "audit": {
            "columns": {
                "occurredAt": "Date and time",
                "event": "What happened",
                "result": "Result",
                "actor": "Who"
            },
            "systemActor": "Automatic process",
            "eventFilterCaption": "Filter by event",
            "count_one": "{{count}} event",
            "count_other": "{{count}} events",
            "empty": "No events recorded yet."
        }
    },
    "common": {
        "actions": {
            "cancel": "Cancel",
            "confirm": "Confirm",
            "retry": "Try again",
            "download": "Download",
            "close": "Close",
            "back": "Back",
            "reload": "Reload the page"
        },
        "status": {
            "loading": "Loading…",
            "noData": "No data"
        },
        "form": {
            "showPassword": "Show password",
            "hidePassword": "Hide password",
            "clear": "Clear the text",
            "requiredMark": "*",
            "selectPlaceholder": "Choose an option",
            "characterCount": "{{count}} of {{max}}",
            "copy": "Copy",
            "copied": "Copied",
            "copyFailed": "Could not copy.",
            "noOptions": "No option matches",
            "loadingOptions": "Loading options…",
            "pickColor": "Pick the color",
            "colorContrast": "Contrast on white: {{ratio}}:1",
            "colorLowContrast": "This color is hard to read on white. Try {{suggestion}}.",
            "colorUseSuggestion": "Use {{color}}",
            "selectAll": "Select all ({{count}})",
            "unselectAll": "Clear all",
            "selectMatching": "Select the {{count}} matching",
            "unselectMatching": "Clear the {{count}} matching",
            "moreSelected": "+{{count}} more"
        },
        "selection": {
            "clear": "Clear selection",
            "actionsLabel": "Actions for the selected",
            "summaryLabel": "The selection"
        },
        "repeating": {
            "row": "Row {{number}}",
            "add": "Add",
            "removeShort": "Remove",
            "clearShort": "Clear",
            "remove": "Remove «{{row}}»",
            "clear": "Clear «{{row}}»",
            "maxRows_one": "Up to {{count}} row",
            "maxRows_other": "Up to {{count}} rows",
            "confirmTitle": "Remove «{{row}}»?",
            "confirmText": "It will be deleted when the form is saved.",
            "blockedTitle": "It cannot be removed",
            "understood": "Got it",
            "rowHeader": "Row",
            "actionsHeader": "Actions",
            "confirmTextNow": "It will be deleted right away.",
            "saveRow": "Save «{{row}}»",
            "discardRow": "Undo the changes to «{{row}}»"
        },
        "editableTable": {
            "pending_one": "{{count}} row with unsaved changes.",
            "pending_other": "{{count}} rows with unsaved changes.",
            "saveAll": "Save all",
            "discardAll": "Discard",
            "notSaved_one": "{{count}} row was not saved. Check its errors.",
            "notSaved_other": "{{count}} rows were not saved. Check their errors.",
            "confirmTitle": "Discard the unsaved changes?",
            "confirmText_one": "The changes to {{count}} row will be lost.",
            "confirmText_other": "The changes to {{count}} rows will be lost.",
            "discardAndContinue": "Discard and continue"
        },
        "transfer": {
            "available": "Available",
            "chosen": "Chosen",
            "search": "Search",
            "markVisible": "Mark all visible in «{{list}}»",
            "markedOf": "{{marked}} of {{count}} marked",
            "moveMarked": "Move the marked ones to chosen",
            "moveAll": "Move all to chosen",
            "returnMarked": "Return the marked ones to available",
            "returnAll": "Return all to available",
            "emptyAvailable": "Nothing left to choose.",
            "noMatches": "Nothing matches «{{text}}».",
            "emptyChosen": "Nothing chosen. Mark them on the left and move them with ›."
        },
        "help": {
            "button": "Help for this screen",
            "close": "Close the help",
            "next": "Next",
            "back": "Back",
            "done": "Done",
            "stepOf": "Step {{current}} of {{total}}",
            "goToStep": "Go to step {{number}}",
            "dontShowAgain": "Do not show again on entering"
        },
        "filterDrawer": {
            "open": "Filters",
            "openWithCount": "Filters ({{count}})",
            "title": "Filters",
            "close": "Close the filters",
            "apply": "Search",
            "clear": "Clear",
            "any": "Any",
            "from": "From",
            "to": "To",
            "operator": "Comparison",
            "value": "Amount",
            "operators": {
                "eq": "Equal to",
                "gt": "Greater than",
                "gte": "At least",
                "lt": "Less than",
                "lte": "At most"
            },
            "rangeBackwards": "It must be equal to or greater than «From».",
            "dateBeforeMin": "It cannot be before {{date}}.",
            "dateAfterMax": "It cannot be after {{date}}.",
            "chipFrom": "{{label}} from",
            "chipTo": "{{label}} to"
        },
        "recordCard": {
            "open": "Open",
            "actions": "More actions",
            "showDetails": "See details",
            "hideDetails": "Hide details",
            "loading": "Loading"
        },
        "skeleton": {
            "loading": "Loading"
        },
        "actionsMenu": {
            "back": "Back"
        },
        "wizard": {
            "next": "Next",
            "back": "Back",
            "skip": "Skip this step",
            "optional": "Optional",
            "skipped": "Skipped",
            "stepOf": "Step {{current}} of {{total}}",
            "actionsTop": "Step buttons, top",
            "actionsBottom": "Step buttons, bottom"
        },
        "language": {
            "switchTo": {
                "es": "Switch to Spanish",
                "en": "Switch to English"
            },
            "switchToNamed": "Switch to {{name}}",
            "choose": "Language: {{name}}. Choose another"
        },
        "colorScheme": {
            "label": "Light or dark",
            "switchTo": {
                "light": "Switch to light mode",
                "dark": "Switch to dark mode"
            }
        },
        "toast": {
            "done": "Done",
            "error": "Something went wrong",
            "warning": "Heads up",
            "info": "Notice",
            "working": "Working…"
        },
        "waiting": {
            "title": "One moment",
            "text": "We're processing your request. Don't close this window."
        },
        "newBuild": {
            "message": "A new version of the system is available. Reload the page to use it.",
            "short": "New version available",
            "reload": "Reload"
        },
        "install": {
            "banner": "Install this app on your device to open it faster",
            "action": "Install",
            "howTo": "How to install",
            "dismiss": "Not now",
            "gotIt": "Got it",
            "menuLabel": "Install the app",
            "iosModern": {
                "title": "Install on your iPhone or iPad",
                "step1": "Tap ⋯ (the three dots) next to the address bar.",
                "step2": "Tap “Share”.",
                "step3": "Tap “Add to Home Screen”.",
                "step4": "Keep “Open as Web App” on and tap “Add”."
            },
            "iosClassic": {
                "title": "Install on your iPhone",
                "step1": "Tap the Share button (the square with an up arrow).",
                "step2": "Tap “Add to Home Screen”.",
                "step3": "Tap “Add”."
            },
            "androidFirefox": {
                "title": "Install in Firefox",
                "step1": "Tap the ⋮ menu.",
                "step2": "Tap “Install” or “Add to Home screen”.",
                "step3": "Confirm."
            }
        },
        "countdown": {
            "done": "It is over",
            "daysShort": "d"
        },
        "pdfViewer": {
            "openInTab": "Open in another tab",
            "download": "Download"
        },
        "legal": {
            "cookies": {
                "region": "Cookie notice",
                "text": "We use cookies so your session and your preferences work. By continuing, you accept their use.",
                "policy": "Cookie policy",
                "accept": "Accept"
            },
            "terms": {
                "title": "Terms and conditions",
                "version": "Version {{version}}",
                "checkbox": "I have read and accept the terms",
                "readToEnd": "Read to the end to be able to accept.",
                "accept": "I accept",
                "decline": "I do not accept",
                "saveFailed": "Your answer could not be saved. Try again."
            }
        },
        "upload": {
            "hint": "Drop your file here",
            "hintMultiple": "Drop your files here",
            "choose": "Choose file",
            "attach": "Attach",
            "empty": "No file chosen",
            "chooseImage": "Choose image",
            "changeImage": "Change image",
            "removeImage": "Remove image",
            "template": "Download the template",
            "chooseMultiple": "Choose files",
            "remove": "Remove {{name}}",
            "invalidTitle": "File not allowed",
            "invalidType": "File type not valid: “{{name}}”.",
            "acceptedTypes": "Allowed types: {{accept}}",
            "mediaNames": {
                "image": "image",
                "audio": "audio",
                "video": "video"
            },
            "tooLarge": "“{{name}}” is larger than {{max}}.",
            "tooLargeShort": "Larger than allowed",
            "totalTooLarge": "With “{{name}}”, the files are larger than {{max}} in total.",
            "totalTooLargeShort": "Together they are larger than allowed",
            "tooManyFiles_one": "You can upload up to {{count}} file.",
            "tooManyFiles_other": "You can upload up to {{count}} files.",
            "maxSizeHint": "Up to {{max}} per file",
            "maxTotalSizeHint": "Up to {{max}} in total",
            "maxFilesHint_one": "Up to {{count}} file",
            "maxFilesHint_other": "Up to {{count}} files",
            "summary_one": "{{count}} file · {{total}}",
            "summary_other": "{{count}} files · {{total}}",
            "summaryOf_one": "{{count}} file · {{total}} of {{max}}",
            "summaryOf_other": "{{count}} files · {{total}} of {{max}}",
            "upload": "Upload",
            "replace": "Replace",
            "cancel": "Cancel",
            "download": "Download the file",
            "failed": "The file could not be uploaded. Try again.",
            "starting": "Starting the upload…",
            "processing": "Checking the file…",
            "cancelled": "The upload was canceled.",
            "amount": "{{loaded}} of {{total}}",
            "speed": "{{size}}/s",
            "remaining_one": "{{count}} second left",
            "remaining_other": "{{count}} seconds left",
            "status": {
                "pending": "Pending",
                "uploading": "Uploading {{percent}} %",
                "processing": "Processing",
                "uploaded": "Uploaded",
                "failed": "Not uploaded"
            },
            "pond": {
                "loading": "Loading",
                "loadError": "Could not load",
                "waitingForSize": "Waiting for size",
                "sizeNotAvailable": "Size not available",
                "invalidField": "Some files are not valid",
                "processing": "Uploading",
                "processingComplete": "Uploaded",
                "processingAborted": "Upload canceled",
                "processingError": "Could not upload",
                "noTransferId": "The upload could not start",
                "revertError": "Could not undo",
                "removeError": "Could not remove",
                "tapToCancel": "tap to cancel",
                "tapToRetry": "tap to retry",
                "tapToUndo": "tap to undo",
                "remove": "Remove",
                "abortLoad": "Cancel",
                "retryLoad": "Retry",
                "abortProcessing": "Cancel",
                "undoProcessing": "Undo",
                "retryProcessing": "Retry",
                "processItem": "Upload"
            }
        },
        "download": {
            "formats": {
                "pdf": {
                    "label": "PDF",
                    "hint": "To read, print or archive"
                },
                "xlsx": {
                    "label": "Excel",
                    "hint": "To filter and cross with other data"
                },
                "csv": {
                    "label": "CSV",
                    "hint": "Plain text, to import into another system"
                }
            }
        },
        "downloads": {
            "title": "Downloads",
            "summaryDownloading_one": "Downloading {{count}} file…",
            "summaryDownloading_other": "Downloading {{count}} files…",
            "summaryCompleted_one": "{{count}} download complete",
            "summaryCompleted_other": "{{count}} downloads complete",
            "summaryFailed_one": "{{count}} download could not be completed",
            "summaryFailed_other": "{{count}} downloads could not be completed",
            "collapse": "Minimize",
            "expand": "Show downloads",
            "close": "Close",
            "cancel": "Cancel download",
            "cancelOf": "Cancel the download of {{name}}",
            "completedOf": "{{name}} downloaded",
            "failedOf": "Could not download {{name}}",
            "canceledOf": "The download of {{name}} was canceled",
            "preparing": "Preparing the file…",
            "progressOf": "{{loaded}} of {{total}}",
            "progressLoaded": "{{loaded}} downloaded",
            "failed": "Could not download",
            "canceled": "Canceled"
        },
        "charts": {
            "viewAsTable": "View as table",
            "legend": "What each series is",
            "viewAsChart": "View as chart",
            "less": "Less",
            "more": "More",
            "day": "Day"
        }
    },
    "layout": {
        "skipToContent": "Skip to content",
        "barActions": {
            "more": "More actions"
        },
        "drawer": {
            "open": "Open the menu",
            "ariaLabel": "Main menu",
            "expand": "Expand the side menu",
            "collapse": "Collapse the side menu",
            "more": "More",
            "showTabs": "Show the tabs",
            "editTabs": "Edit the bar",
            "editTabsHint": "Choose up to {{count}} screens. The rest stay in “More”.",
            "tabInBar": "{{label}} in the bar",
            "resetTabs": "Reset",
            "doneEditing": "Done",
            "scrollDown": "See more of the menu",
            "scrollUp": "See the top of the menu",
            "submenuBack": "Back"
        },
        "account": {
            "open": "Open your account menu",
            "panel": "Your account",
            "myProfile": "My profile"
        },
        "settings": {
            "open": "Settings",
            "language": "Language",
            "colorScheme": "Light or dark",
            "light": "Light",
            "dark": "Dark",
            "system": "Automatic"
        },
        "fontSize": {
            "label": "Text size",
            "normal": "Normal",
            "large": "Large",
            "xLarge": "Extra large"
        },
        "languageName": {
            "es": "Español",
            "en": "English"
        },
        "breadcrumbs": "You are here",
        "signOut": "Sign out",
        "navigating": "Loading the screen"
    },
    "auth": {
        "signIn": {
            "title": "Sign in",
            "subtitle": "Sign in with your email and your password.",
            "email": "Email",
            "password": "Password",
            "remember": "Keep me signed in on this device",
            "submit": "Sign in",
            "forgot": "Forgot your password?"
        },
        "forgotPassword": {
            "title": "Recover your password",
            "subtitle": "Type your email. We will send you a link to choose a new password.",
            "email": "Email",
            "submit": "Send the link",
            "sentTitle": "Check your email",
            "sent": "If {{email}} has an account, a link will arrive in a few minutes. If you do not see it, check your spam folder.",
            "backToSignIn": "Back to sign in"
        },
        "changePassword": {
            "title": "Change password",
            "current": "Current password",
            "next": "New password",
            "confirm": "Repeat the new password",
            "submit": "Change password",
            "mismatch": "The two new passwords are not the same.",
            "sameAsCurrent": "The new password must be different from the current one.",
            "notAccepted": "The new password does not meet the requirements.",
            "done": "Your password was changed."
        },
        "passwordRules": {
            "title": "The new password must have",
            "minLength": "At least {{count}} characters",
            "lowercase": "A lowercase letter",
            "uppercase": "An uppercase letter",
            "number": "A number",
            "symbol": "A symbol, for example ! ? # -",
            "met": "done",
            "missing": "missing"
        }
    },
    "access": {
        "permissions": {
            "countOf": "{{count}} of {{total}}",
            "allOf": "All the permissions of {{group}}"
        }
    },
    "metricCard": {
        "trend": {
            "up": "Went up",
            "down": "Went down",
            "flat": "No change"
        }
    },
    "errorPage": {
        "goHome": "Go to the home page",
        "retry": "Try again",
        "reload": "Reload",
        "newVersion": {
            "title": "There is a new version",
            "text": "Reload the page to use it."
        },
        "notFound": {
            "title": "This page does not exist",
            "text": "Check that the address is complete."
        },
        "forbidden": {
            "title": "You do not have permission to see this screen",
            "text": "If you need access, contact the administrator."
        },
        "serverError": {
            "title": "Something failed on our side",
            "text": "We could not show this screen. Try again in a moment or contact support."
        }
    },
    "problems": {
        "offline": {
            "title": "No connection",
            "detail": "We couldn't connect. Check your connection and try again."
        },
        "unauthenticated": {
            "title": "You need to sign in",
            "detail": "Your session ended. Sign in again."
        },
        "forbidden": {
            "title": "You don't have permission to do this",
            "detail": "You don't have permission to do this. If you need it, contact the administrator."
        },
        "notFound": {
            "title": "We couldn't find what you're looking for",
            "detail": "What you're looking for doesn't exist or is no longer available."
        },
        "conflict": {
            "title": "This can't be done right now",
            "detail": "The record no longer allows this. Refresh the screen and try again."
        },
        "payloadTooLarge": {
            "title": "What you sent is too large",
            "detail": "The file or data exceeds the maximum allowed size."
        },
        "csrfTokenMismatch": {
            "title": "The page needs to be refreshed",
            "detail": "The page is out of date. Reload it and try again."
        },
        "validation": {
            "title": "The submitted data is not valid",
            "detail": "Check the highlighted fields and try again."
        },
        "tooManyRequests": {
            "title": "Too many attempts in a row",
            "detail": "Too many attempts in a row. Wait a moment and try again."
        },
        "serverError": {
            "title": "We couldn't complete your request",
            "detail": "We couldn't complete your request. Try again in a moment or contact support."
        },
        "serviceUnavailable": {
            "title": "The service is unavailable",
            "detail": "The service is unavailable. Try again later."
        },
        "generic": {
            "title": "We couldn't complete your request",
            "detail": "We couldn't complete your request. If it continues, contact support."
        },
        "gone": {
            "title": "This is no longer available",
            "detail": "The link or record expired or was already used."
        }
    },
    "richText": {
        "toolbar": {
            "label": "Text formatting",
            "textStyle": "Text style",
            "paragraph": "Text",
            "heading2": "Heading",
            "heading3": "Subheading",
            "bold": "Bold",
            "italic": "Italic",
            "underline": "Underline",
            "strike": "Strikethrough",
            "bulletList": "Bulleted list",
            "orderedList": "Numbered list",
            "blockquote": "Quote",
            "codeBlock": "Code",
            "link": "Link",
            "align": {
                "left": "Align left",
                "center": "Center",
                "right": "Align right"
            },
            "clear": "Clear formatting",
            "undo": "Undo",
            "redo": "Redo"
        },
        "linkDialog": {
            "url": "Link address",
            "save": "Set the link",
            "remove": "Remove the link",
            "invalid": "Type a web address (https://…), an email (mailto:…) or a phone (tel:…)."
        },
        "counter": "{{count}} of {{max}} characters"
    },
    "mexico": {
        "efirma": {
            "certificate": "Certificate (.cer)",
            "certificateHelp": "The e.firma .cer file.",
            "privateKey": "Private key (.key)",
            "privateKeyHelp": "The .key file of the same e.firma.",
            "password": "Key password",
            "passwordHelp": "The e.firma one. It is not saved.",
            "notCertificate": "The file is not a certificate. Choose the e.firma .cer.",
            "otherRfc": "The certificate belongs to RFC {{rfc}}, not {{expected}}.",
            "lockedNotValid": "It turns on with a valid certificate.",
            "lockedOtherRfc": "It turns on with a certificate for RFC {{expected}}.",
            "rfc": "RFC",
            "curp": "CURP",
            "representative": "Legal representative",
            "certificateNumber": "Certificate number",
            "validity": "Valid",
            "validityRange": "From {{from}} to {{to}}",
            "branch": "Branch",
            "verify": "Check the e.firma",
            "verified": "The key and the password are correct.",
            "verifyFailed": "The e.firma could not be checked. Try again.",
            "problems": {
                "notKey": "The file is not a private key. Choose the e.firma .key.",
                "wrongPassword": "The password is not correct.",
                "otherCertificate": "The key does not belong to this certificate."
            },
            "status": {
                "valid": "Valid",
                "expired": "Expired",
                "notYetValid": "Not valid yet"
            }
        },
        "cfdi": {
            "withoutFolio": "No series or folio",
            "version": "CFDI {{version}}",
            "issuer": "Issued by",
            "receiver": "Issued to",
            "issuedAt": "Date",
            "uuid": "Tax folio",
            "copyUuid": "Copy the tax folio",
            "subtotal": "Subtotal",
            "taxes": "Taxes",
            "total": "Total",
            "concepts": "Items",
            "description": "Description",
            "quantity": "Quantity",
            "amount": "Amount",
            "otherReceiver": "The invoice is for RFC {{rfc}}, not {{expected}}.",
            "notStamped": "The invoice is not valid. The SAT stamp is missing.",
            "voucherTypes": {
                "I": "Income",
                "E": "Expense",
                "T": "Transfer",
                "N": "Payroll",
                "P": "Payment"
            }
        }
    },
    "validation": {
        "rfc": "The RFC is not valid. Check its letters, the date and the homoclave.",
        "curp": "The CURP is not valid. Check its 18 characters.",
        "clabe": "The CLABE is not valid. Check its 18 digits.",
        "sameAs": "It must match {{other}}.",
        "sameAsUnnamed": "It doesn't match.",
        "percent": "Enter a percentage between {{min}} and {{max}}.",
        "postalCode": "The postal code has 5 digits.",
        "listDuplicate": "It is already in row {{row}}.",
        "listOrderBetween": "It must be between {{previous}} (row {{previousRow}}) and {{next}} (row {{nextRow}}).",
        "listOrderAbovePrevious": "It must be greater than {{previous}} (row {{previousRow}}).",
        "listOrderBelowPrevious": "It must be less than {{previous}} (row {{previousRow}}).",
        "listOrderBelowNext": "It must be less than {{next}} (row {{nextRow}}).",
        "listOrderAboveNext": "It must be greater than {{next}} (row {{nextRow}}).",
        "listTotalMax": "Together they add up to {{total}} and the maximum is {{max}}.",
        "minutesFromNow_one": "Choose a time at least {{count}} minute from now.",
        "minutesFromNow_other": "Choose a time at least {{count}} minutes from now.",
        "minutesAfter_one": "It must be at least {{count}} minute after the start.",
        "minutesAfter_other": "It must be at least {{count}} minutes after the start.",
        "default": "The value is not valid.",
        "required": "This field is required.",
        "notType": "The value doesn't have the expected format.",
        "oneOf": "Choose one of the options.",
        "notOneOf": "That value isn't allowed.",
        "email": "Enter a valid email, for example name@company.com.",
        "url": "Enter a valid web address.",
        "uuid": "The identifier is not valid.",
        "stringLength_one": "Enter exactly {{count}} character.",
        "stringLength_other": "Enter exactly {{count}} characters.",
        "stringMin_one": "Enter at least {{count}} character.",
        "stringMin_other": "Enter at least {{count}} characters.",
        "stringMax_one": "Enter at most {{count}} character.",
        "stringMax_other": "Enter at most {{count}} characters.",
        "matches": "The format is not valid.",
        "trim": "Remove the spaces at the beginning and the end.",
        "lowercase": "Write it in lowercase.",
        "uppercase": "Write it in uppercase.",
        "numberMin": "It can't be less than {{min}}.",
        "numberMax": "It can't be greater than {{max}}.",
        "lessThan": "It must be less than {{less}}.",
        "moreThan": "It must be greater than {{more}}.",
        "positive": "It must be a positive number.",
        "negative": "It must be a negative number.",
        "integer": "It must be a whole number.",
        "dateMin": "The date can't be before {{min}}.",
        "dateMax": "The date can't be after {{max}}.",
        "timeMin": "The time can't be before {{min}}.",
        "timeMax": "The time can't be after {{max}}.",
        "monthMin": "The month can't be before {{min}}.",
        "monthMax": "The month can't be after {{max}}.",
        "filesMin_one": "Attach at least {{count}} file.",
        "filesMin_other": "Attach at least {{count}} files.",
        "fixedToMin": "Adjusted to the minimum: {{limit}}.",
        "fixedToMax": "Adjusted to the maximum: {{limit}}.",
        "arrayMin_one": "Choose at least {{count}} option.",
        "arrayMin_other": "Choose at least {{count}} options.",
        "arrayMax_one": "Choose at most {{count}} option.",
        "arrayMax_other": "Choose at most {{count}} options.",
        "arrayLength_one": "Choose exactly {{count}} option.",
        "arrayLength_other": "Choose exactly {{count}} options."
    },
    "dictionaries": {
        "unknown": {
            "label": "No status",
            "tooltip": ""
        }
    },
    "security": {
        "passkeys": {
            "cancelled": "No passkey was used. You can try again.",
            "alreadyRegistered": "That passkey is already registered in your account.",
            "wrongDomain": "Passkeys only work at the official address of the system.",
            "failed": "The browser could not use the passkey.",
            "unsupported": "This browser does not support passkeys."
        },
        "twoStep": {
            "title": "Two-step verification",
            "description": "Asks for a second step when you sign in, besides your password.",
            "active": "On",
            "activeSince": "Since {{date}}",
            "inactive": "Off",
            "inactiveTooltip": "Your account is only protected by your password.",
            "passkeysTitle": "Passkeys",
            "add": "Add",
            "passkeysEmpty": "Sign in with the fingerprint, face or PIN of your device.",
            "passkeyUsed": "Last used {{date}}",
            "passkeyCreated": "Created {{date}}",
            "removePasskey": "Remove {{name}}",
            "removePasskeyTooltip": "Remove this passkey",
            "appTitle": "Authenticator app",
            "appActiveSince": "On since {{date}}",
            "appDescription": "Sign in with the 6-digit code from your app.",
            "activate": "Turn on",
            "deactivate": "Turn off",
            "codesTitle": "Recovery codes",
            "codesRemaining_one": "You have {{count}} unused code left.",
            "codesRemaining_other": "You have {{count}} unused codes left.",
            "codesNone": "You have no codes left. Generate new ones.",
            "regenerate": "Generate new ones",
            "passwordLabel": "Your current password",
            "passwordRequired": "Type your password.",
            "disableTitle": "Turn off the authenticator app?",
            "disableText": "If you do not have a passkey, your account will only be protected by your password and your recovery codes will stop working.",
            "removeTitle": "Remove “{{name}}”?",
            "removeText": "You will no longer be able to sign in with this passkey. Also delete it from your device or password manager.",
            "remove": "Remove",
            "regenerateTitle": "Generate new codes?",
            "regenerateText": "The codes you have now will stop working.",
            "generate": "Generate",
            "passkeyDialogTitle": "Add a passkey",
            "passkeyDialogText": "You will be able to sign in with the fingerprint, face or PIN of this device or of your phone, without typing your password.",
            "passkeyName": "Name to recognize it (optional)",
            "passkeyNamePlaceholder": "For example: work MacBook",
            "createPasskey": "Create passkey",
            "totpDialogTitle": "Turn on the authenticator app",
            "totpStep1": "1. Open your app (Google Authenticator, Microsoft Authenticator, 1Password…) and scan this code.",
            "totpQrAlt": "QR code for the authenticator app",
            "totpCantScan": "If you cannot scan, type this key in your app:",
            "totpStep2": "2. Type the 6-digit code the app shows.",
            "codeLabel": "Code",
            "codeRequired": "Type the 6-digit code.",
            "codeFormat": "The code has 6 digits.",
            "passkeyAdded": "Passkey added",
            "passkeyRemoved": "Passkey removed",
            "appActivated": "Authenticator app turned on",
            "appDeactivated": "Authenticator app turned off"
        },
        "recoveryCodes": {
            "title": "Save your recovery codes",
            "warning": "This is the only time you will see them. Each one works only once to sign in without your phone or your passkey.",
            "copyAll": "Copy all",
            "download": "Download .txt",
            "saved": "I saved them in a safe place",
            "done": "Done",
            "fileTitle": "{{appName}} · recovery codes",
            "fileAccount": "Account: {{account}}",
            "fileGenerated": "Generated: {{date}}",
            "fileHowTo": "Each code works only once to sign in without your phone or your passkey.",
            "fileKeepSafe": "Keep them in a safe place.",
            "fileName": "recovery-codes-{{date}}.txt"
        },
        "secondStep": {
            "intro": "Confirm it is you to finish signing in.",
            "usePasskey": "Use my passkey",
            "or": "or",
            "appCodeLabel": "Code from your authenticator app",
            "appCodeHelp": "Type the 6 digits your app shows.",
            "recoveryCodeLabel": "Recovery code",
            "recoveryCodeHelp": "One of those you saved when you turned on verification. Each one works only once.",
            "recoveryCodeRequired": "Type one of your recovery codes.",
            "recoveryCodeFormat": "They look like ABCDE-FGHJK.",
            "confirm": "Confirm",
            "useRecovery": "Use a recovery code",
            "useApp": "Use the code from my authenticator app",
            "otherAccount": "Sign in with another account",
            "remainingAttempts_one": "You have {{count}} attempt left.",
            "remainingAttempts_other": "You have {{count}} attempts left."
        },
        "sessions": {
            "title": "My sessions",
            "description": "Devices where you are signed in. If you do not recognize one, sign out of the others and change your password.",
            "current": "This device",
            "device": "{{browser}} on {{platform}}",
            "otherBrowser": "Another browser",
            "otherPlatform": "another system",
            "since": "Since {{date}}",
            "network": "network {{network}}",
            "onlyThis": "Your session is only open on this device.",
            "closeOthers": "Sign out of the other devices",
            "confirmTitle": "Sign out of the other devices?",
            "confirmText_one": "You will be signed out of {{count}} device. You will stay signed in on this one.",
            "confirmText_other": "You will be signed out of {{count}} devices. You will stay signed in on this one.",
            "confirm": "Sign out of the others",
            "closed_one": "Signed out of {{count}} device",
            "closed_other": "Signed out of {{count}} devices",
            "noneClosed": "There were no sessions open on other devices"
        },
        "activity": {
            "title": "Account activity",
            "description": "Recent activity. If you do not recognize it, change your password.",
            "empty": "There is no activity yet.",
            "from": "{{device}} · network {{network}}",
            "kinds": {
                "signedIn": "Signed in",
                "signInFailed": "Sign-in attempt with a wrong password",
                "signedOut": "Signed out",
                "passwordChanged": "Changed the password",
                "twoStepEnabled": "Turned on two-step verification",
                "twoStepDisabled": "Turned off two-step verification",
                "passkeyAdded": "Added a passkey",
                "passkeyRemoved": "Removed a passkey",
                "recoveryCodesGenerated": "Generated new recovery codes",
                "recoveryCodeUsed": "Signed in with a recovery code",
                "sessionsClosed": "Signed out of the other devices"
            }
        }
    },
    "calendar": {
        "details": {
            "when": "When",
            "timeRange": "{{date}}, {{start}} to {{end}}",
            "allDay": "{{date}}, all day",
            "location": "Where",
            "meeting": "Online meeting",
            "join": "Join",
            "attendees": "Guests",
            "attendeesCount_one": "{{count}} guest",
            "attendeesCount_other": "{{count}} guests",
            "response": {"accepted": "Going", "declined": "Not going", "pending": "No answer"},
            "reminder": "Reminder",
            "reminderUnit": {
                "atStart": "At start",
                "minutes_one": "{{count}} minute before",
                "minutes_other": "{{count}} minutes before",
                "hours_one": "{{count}} hour before",
                "hours_other": "{{count}} hours before",
                "days_one": "{{count}} day before",
                "days_other": "{{count}} days before"
            },
            "notes": "Notes"
        },
        "previous": "Previous",
        "next": "Next",
        "today": "Today",
        "view": "Calendar view",
        "views": {
            "month": "Month",
            "week": "Week",
            "day": "Day",
            "list": "List"
        }
    },
    "kanban": {
        "dueCompleted": "Was due {{date}}",
        "complete": "Complete “{{title}}”",
        "reopen": "Reopen “{{title}}”",
        "completed": "Completed",
        "collapseColumn": "Collapse “{{column}}”",
        "expandColumn": "Expand “{{column}}”",
        "addCard": "Add a card to {{column}}",
        "addCardPlaceholder": "Card title (Enter to add)",
        "cardActions": "Actions for “{{title}}”",
        "columnActions": "Actions for {{column}}",
        "dueOverdue": "Was due {{date}}",
        "dueToday": "Due today",
        "dueOn": "Due {{date}}",
        "checklist": "{{done}} of {{total}} to-dos done",
        "comments_one": "{{count}} comment",
        "comments_other": "{{count}} comments",
        "attachments_one": "{{count}} attachment",
        "attachments_other": "{{count}} attachments",
        "assignees": "Assigned to: {{names}}",
        "instructions": "Space to lift the card, arrows to move it and space to drop it. Escape cancels.",
        "lifted": "You lifted “{{title}}”, in {{column}}, position {{position}}.",
        "moving": "Going to {{column}}, position {{position}}.",
        "dropped": "You dropped “{{title}}” in {{column}}, position {{position}}.",
        "cancelled": "“{{title}}” stayed where it was.",
        "overLimit": "Over the limit of {{limit}} cards.",
        "emptyFiltered": "No card here matches the search.",
        "empty": "No cards. Drag one here."
    },
    "sortableTable": {
        "instructions": "Space to lift the row, up and down arrows to move it and space to drop it. Escape cancels.",
        "handleHeader": "Move",
        "handle": "Move “{{title}}”, position {{position}}",
        "moveHeader": "Move up or down",
        "moveUp": "Move “{{title}}” up",
        "moveDown": "Move “{{title}}” down",
        "moveUpHint": "Move up",
        "moveDownHint": "Move down",
        "moved": "“{{title}}” moved from position {{fromPosition}} to {{position}} of {{total}}.",
        "position": "Order",
        "lifted": "You lifted “{{title}}”, position {{position}} of {{total}}.",
        "moving": "“{{title}}” is going from position {{fromPosition}} to {{position}} of {{total}}.",
        "movingBack": "“{{title}}” went back to position {{position}} of {{total}}.",
        "dropped": "“{{title}}” moved from position {{fromPosition}} to {{position}} of {{total}}.",
        "cancelled": "“{{title}}” stayed in position {{position}}.",
        "reverted": "“{{title}}” could not be moved. It went back to position {{position}}.",
        "empty": "No rows.",
        "noValue": "—"
    },
    "inbox": {
        "labels": "Labels",
        "select": "Select “{{subject}}”",
        "messageActions": "Actions for “{{subject}}”",
        "threadCount_one": "{{count}} message in the conversation",
        "threadCount_other": "{{count}} messages in the conversation",
        "cc": "Cc: {{cc}}",
        "openAttachment": "Open {{name}}",
        "expandMessage": "Open the message from {{name}} ({{date}})",
        "listLabel": "Messages",
        "folders": "Folders",
        "empty": "There are no messages here.",
        "noMessageSelected": "Choose a message to read it.",
        "star": "Star",
        "unstar": "Remove star",
        "unread": "Unread",
        "attachments": "Attachments",
        "to": "To: {{to}}",
        "back": "Back",
        "unreadCount_one": "{{count}} unread",
        "unreadCount_other": "{{count}} unread"
    },
    "account": {
        "reset": {
            "title": "Choose a new password",
            "subtitle": "Type the password you will sign in with.",
            "done": "You can now sign in with your new password.",
            "goToSignIn": "Go to sign in",
            "missingToken": "The link is not valid. Ask for a new one in “Forgot your password?”.",
            "askAgain": "Ask for another link"
        },
        "profile": {
            "tabs": {
                "label": "Parts of your profile",
                "data": "Your details",
                "security": "Security",
                "preferences": "Preferences"
            },
            "data": {
                "title": "Your details",
                "text": "This is how other people see you in the app.",
                "name": "Name",
                "email": "Email",
                "emailHelp": "To change it, contact the administrator.",
                "phone": "Phone (optional)",
                "phoneInvalid": "Type 7 to 15 digits, with + at the start if it is from another country.",
                "save": "Save",
                "saved": "Your details were saved."
            },
            "password": {
                "title": "Password",
                "text": "Use a password different from the ones on other sites."
            },
            "preferences": {
                "title": "Appearance",
                "text": "These preferences are saved in this browser."
            }
        },
        "demo": {
            "totpCode": "Use the sample code",
            "totpCodeHelp": "Demo only. Fills in the code your app would show.",
            "passkeyNote": "The passkey is saved on your device. When you finish the test, delete it from your password manager.",
            "securityNote": "Demo. Turn on verification, sign out and sign in again to see the second step. Reloading the page clears it.",
            "server": {
                "wrongCredentialsTitle": "You could not sign in",
                "wrongCredentials": "In the demo you sign in with {{email}} and any password.",
                "noSessionTitle": "Your session ended",
                "noSession": "Sign in again.",
                "validationTitle": "Check the data",
                "validationDetail": "Some fields need to be fixed.",
                "passwordRequired": "Enter your password to confirm.",
                "nameRequired": "Enter your name.",
                "wrongCodeTitle": "The code does not match",
                "wrongCode": "Type the code your app shows right now.",
                "expiredTitle": "Time is up",
                "expired": "More than 5 minutes went by. Type your password again.",
                "lockedTitle": "Too many attempts",
                "locked": "Type your password again.",
                "defaultPasskeyName": "Passkey {{number}}",
                "profileSaved": "Your details were saved."
            }
        }
    }
});
