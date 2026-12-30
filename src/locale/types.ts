export interface Locale {
  locale: string;
  Common: {
    close: string;
    loading: string;
    more: string;
    confirm: string;
    cancel: string;
  };
  Empty: {
    description: string;
  };
  Drawer: {
    close: string;
    ariaLabel: string;
  };
  Alert: {
    close: string;
  };
  FloatButton: {
    backTop: string;
    openMenu: string;
    closeMenu: string;
  };
  Breadcrumb: {
    label: string;
  };
  Steps: {
    label: string;
  };
  Collapse: {
    expand: string;
    collapse: string;
  };
  Spin: {
    loading: string;
  };
  Avatar: {
    more: string;
  };
  Message: {
    regionLabel: string;
    close: string;
  };
  Splitter: {
    resize: string;
    collapse: string;
    expand: string;
  };
  Pagination: {
    itemsPerPage: string;
    jumpTo: string;
    page: string;
    prevPage: string;
    nextPage: string;
    prev5: string;
    next5: string;
    total: string;
  };
  Table: {
    filterTitle: string;
    filterConfirm: string;
    filterReset: string;
    filterEmptyText: string;
    filterSearchPlaceholder: string;
    emptyText: string;
    selectAll: string;
    selectInvert: string;
    selectNone: string;
    triggerDesc: string;
    triggerAsc: string;
    cancelSort: string;
    expand: string;
    collapse: string;
  };
  Form: {
    optional: string;
    defaultValidateMessages: {
      required: string;
      whitespace: string;
      type: string;
      minString: string;
      maxString: string;
      lenString: string;
      minNumber: string;
      maxNumber: string;
      pattern: string;
      enum: string;
    };
  };
  DatePicker: {
    placeholder: string;
    rangePlaceholder: [string, string];
    yearPlaceholder: string;
    quarterPlaceholder: string;
    monthPlaceholder: string;
    weekPlaceholder: string;
    today: string;
    now: string;
    ok: string;
    clear: string;
    months: string[];
    shortMonths: string[];
    shortWeekDays: string[];
    yearFormat: string;
    monthBeforeYear: boolean;
  };
  TimePicker: {
    placeholder: string;
    rangePlaceholder: [string, string];
    now: string;
    ok: string;
  };
  Calendar: {
    month: string;
    year: string;
    week: string;
  };
  Upload: {
    uploading: string;
    removeFile: string;
    uploadError: string;
    previewFile: string;
    downloadFile: string;
  };
  Transfer: {
    titles: [string, string];
    searchPlaceholder: string;
    itemUnit: string;
    itemsUnit: string;
    selectAll: string;
    selectCurrent: string;
    selectInvert: string;
    selectNone?: string;
    remove?: string;
    removeAll?: string;
    notFoundContent: string;
  };
  Tour: {
    Next: string;
    Previous: string;
    Finish: string;
  };
  Image: {
    preview: string;
    zoomIn: string;
    zoomOut: string;
    rotateLeft: string;
    rotateRight: string;
    flipX: string;
    flipY: string;
    prev?: string;
    next?: string;
    reset?: string;
  };
  Select: {
    placeholder: string;
    notFoundContent: string;
  };
  Typography: {
    edit: string;
    copy: string;
    copied: string;
    expand: string;
    collapse: string;
  };
  ColorPicker: {
    transparent: string;
    singleColor: string;
    gradientColor: string;
    presets: string;
  };
  Tree: {
    emptyText: string;
  };
  Modal: {
    okText: string;
    cancelText: string;
    justOkText: string;
    close: string;
  };
  Popconfirm: {
    okText: string;
    cancelText: string;
  };
  QRCode: {
    expired: string;
    refresh: string;
    scanned: string;
  };
  Notification: {
    regionLabel: string;
    close: string;
  };
}
