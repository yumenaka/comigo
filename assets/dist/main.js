(function () {

function $parcel$interopDefault(a) {
  return a && a.__esModule ? a.default : a;
}
//此文件需要编译，编译指令请参考 package.json
// 基础插件
const $1a8cbe20bd4985ca$var$isString = (obj)=>typeof obj === 'string';
const $1a8cbe20bd4985ca$var$defer = ()=>{
    let res;
    let rej;
    const promise = new Promise((resolve, reject)=>{
        res = resolve;
        rej = reject;
    });
    promise.resolve = res;
    promise.reject = rej;
    return promise;
};
const $1a8cbe20bd4985ca$var$makeString = (object)=>{
    if (object == null) return '';
    return String(object);
};
const $1a8cbe20bd4985ca$export$a484d9ed6f6ca1a3 = (code)=>$1a8cbe20bd4985ca$var$isString(code) && /^[A-Za-z0-9_@.-]{1,128}$/.test(code) && !code.includes('..') && ![
        '__proto__',
        'constructor',
        'prototype'
    ].includes(code);
const $1a8cbe20bd4985ca$var$callbackApiOf = (plugin)=>plugin?.callbackApi ?? plugin?.constructor?.callbackApi;
const $1a8cbe20bd4985ca$var$copy = (a, s, t)=>{
    a.forEach((m)=>{
        if (s[m]) t[m] = s[m];
    });
};
const $1a8cbe20bd4985ca$var$lastOfPathSeparatorRegExp = /###/g;
const $1a8cbe20bd4985ca$var$cleanKey = (key)=>key && key.includes('###') ? key.replace($1a8cbe20bd4985ca$var$lastOfPathSeparatorRegExp, '.') : key;
const $1a8cbe20bd4985ca$var$canNotTraverseDeeper = (object)=>!object || typeof object !== 'object' && typeof object !== 'function';
const $1a8cbe20bd4985ca$var$getLastOfPath = (object, path, Empty)=>{
    const stack = !$1a8cbe20bd4985ca$var$isString(path) ? path : path.split('.');
    let stackIndex = 0;
    while(stackIndex < stack.length - 1){
        if ($1a8cbe20bd4985ca$var$canNotTraverseDeeper(object)) return {};
        const key = $1a8cbe20bd4985ca$var$cleanKey(stack[stackIndex]);
        if (!object[key] && Empty) object[key] = new Empty();
        if (Object.prototype.hasOwnProperty.call(object, key)) object = object[key];
        else object = {};
        ++stackIndex;
    }
    if ($1a8cbe20bd4985ca$var$canNotTraverseDeeper(object)) return {};
    return {
        obj: object,
        k: $1a8cbe20bd4985ca$var$cleanKey(stack[stackIndex])
    };
};
const $1a8cbe20bd4985ca$var$setPath = (object, path, newValue)=>{
    const { obj: obj, k: k } = $1a8cbe20bd4985ca$var$getLastOfPath(object, path, Object);
    if (obj !== undefined && !(Array.isArray(obj) && k === 'length') || path.length === 1) {
        obj[k] = newValue;
        return;
    }
    let e = path[path.length - 1];
    let p = path.slice(0, path.length - 1);
    let last = $1a8cbe20bd4985ca$var$getLastOfPath(object, p, Object);
    while(last.obj === undefined && p.length){
        e = `${p[p.length - 1]}.${e}`;
        p = p.slice(0, p.length - 1);
        last = $1a8cbe20bd4985ca$var$getLastOfPath(object, p, Object);
        if (last?.obj && typeof last.obj[`${last.k}.${e}`] !== 'undefined') last.obj = undefined;
    }
    last.obj[`${last.k}.${e}`] = newValue;
};
const $1a8cbe20bd4985ca$var$pushPath = (object, path, newValue, concat)=>{
    const { obj: obj, k: k } = $1a8cbe20bd4985ca$var$getLastOfPath(object, path, Object);
    if (!Object.prototype.hasOwnProperty.call(obj, k) || !obj[k]) obj[k] = [];
    obj[k].push(newValue);
};
const $1a8cbe20bd4985ca$var$getPath = (object, path)=>{
    const { obj: obj, k: k } = $1a8cbe20bd4985ca$var$getLastOfPath(object, path);
    if (!obj) return undefined;
    if (!Object.prototype.hasOwnProperty.call(obj, k)) return undefined;
    return obj[k];
};
const $1a8cbe20bd4985ca$var$getPathWithDefaults = (data, defaultData, key)=>{
    const value = $1a8cbe20bd4985ca$var$getPath(data, key);
    if (value !== undefined) return value;
    return $1a8cbe20bd4985ca$var$getPath(defaultData, key);
};
const $1a8cbe20bd4985ca$var$isLeaf = (value)=>value === null || typeof value !== 'object' || value instanceof String;
const $1a8cbe20bd4985ca$var$deepExtend = (target, source, overwrite)=>{
    for(const prop in source)if (prop !== '__proto__' && prop !== 'constructor') {
        if (Object.prototype.hasOwnProperty.call(target, prop)) {
            if ($1a8cbe20bd4985ca$var$isLeaf(target[prop]) || $1a8cbe20bd4985ca$var$isLeaf(source[prop])) {
                if (overwrite) target[prop] = source[prop];
            } else $1a8cbe20bd4985ca$var$deepExtend(target[prop], source[prop], overwrite);
        } else target[prop] = source[prop];
    }
    return target;
};
const $1a8cbe20bd4985ca$var$regexEscape = (str)=>str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
const $1a8cbe20bd4985ca$var$_entityMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};
const $1a8cbe20bd4985ca$var$escape = (data)=>{
    if ($1a8cbe20bd4985ca$var$isString(data)) return data.replace(/[&<>"']/g, (s)=>$1a8cbe20bd4985ca$var$_entityMap[s]);
    return data;
};
class $1a8cbe20bd4985ca$var$RegExpCache {
    constructor(capacity){
        this.capacity = capacity;
        this.regExpMap = new Map();
        this.regExpQueue = [];
    }
    getRegExp(pattern) {
        const regExpFromCache = this.regExpMap.get(pattern);
        if (regExpFromCache !== undefined) return regExpFromCache;
        const regExpNew = new RegExp(pattern);
        if (this.regExpQueue.length === this.capacity) this.regExpMap.delete(this.regExpQueue.shift());
        this.regExpMap.set(pattern, regExpNew);
        this.regExpQueue.push(pattern);
        return regExpNew;
    }
}
const $1a8cbe20bd4985ca$var$chars = [
    ' ',
    ',',
    '?',
    '!',
    ';'
];
const $1a8cbe20bd4985ca$var$looksLikeObjectPathRegExpCache = new $1a8cbe20bd4985ca$var$RegExpCache(20);
const $1a8cbe20bd4985ca$var$looksLikeObjectPath = (key, nsSeparator, keySeparator)=>{
    nsSeparator = nsSeparator || '';
    keySeparator = keySeparator || '';
    const possibleChars = $1a8cbe20bd4985ca$var$chars.filter((c)=>!nsSeparator.includes(c) && !keySeparator.includes(c));
    if (possibleChars.length === 0) return true;
    const r = $1a8cbe20bd4985ca$var$looksLikeObjectPathRegExpCache.getRegExp(`(${possibleChars.map((c)=>c === '?' ? '\\?' : c).join('|')})`);
    let matched = !r.test(key);
    if (!matched) {
        const ki = key.indexOf(keySeparator);
        if (ki > 0 && !r.test(key.substring(0, ki))) matched = true;
    }
    return matched;
};
const $1a8cbe20bd4985ca$var$MAX_JOINED_SEGMENTS = 100;
const $1a8cbe20bd4985ca$var$deepFind = (obj, path, keySeparator = '.')=>{
    if (!obj) return undefined;
    if (obj[path]) {
        if (!Object.prototype.hasOwnProperty.call(obj, path)) return undefined;
        return obj[path];
    }
    if (!keySeparator) return Object.prototype.hasOwnProperty.call(obj, path) ? obj[path] : undefined;
    const tokens = path.split(keySeparator);
    if (tokens.length > $1a8cbe20bd4985ca$var$MAX_JOINED_SEGMENTS) return Object.prototype.hasOwnProperty.call(obj, path) ? obj[path] : undefined;
    let current = obj;
    for(let i = 0; i < tokens.length;){
        if (!current || typeof current !== 'object') return undefined;
        let next;
        let nextPath = '';
        for(let j = i; j < tokens.length; ++j){
            if (j !== i) nextPath += keySeparator;
            nextPath += tokens[j];
            next = current[nextPath];
            if ((typeof next === 'function' || nextPath === '__proto__') && !Object.prototype.hasOwnProperty.call(current, nextPath)) next = undefined;
            if (next !== undefined) {
                if ([
                    'string',
                    'number',
                    'boolean'
                ].includes(typeof next) && j < tokens.length - 1) continue;
                i += j - i + 1;
                break;
            }
        }
        current = next;
    }
    return current;
};
const $1a8cbe20bd4985ca$var$getCleanedCode = (code)=>code?.replace(/_/g, '-');
const $1a8cbe20bd4985ca$var$isSpace = (c)=>c === ' ' || c === '\t' || c === '\n' || c === '\r';
const $1a8cbe20bd4985ca$var$splitFormats = (str, separator)=>{
    const formats = [];
    let depth = 0;
    let quoted = false;
    let prev = '';
    let start = 0;
    for(let i = 0; i < str.length; i += 1){
        if (separator && depth === 0 && str.startsWith(separator, i)) {
            formats.push(str.slice(start, i));
            i += separator.length - 1;
            start = i + 1;
            quoted = false;
            prev = '';
            continue;
        }
        const c = str[i];
        if (quoted) {
            if (c === "'") {
                let j = i + 1;
                while(j < str.length && $1a8cbe20bd4985ca$var$isSpace(str[j]))j += 1;
                if (str[j] === ')' || str[j] === ';') {
                    quoted = false;
                    prev = c;
                }
            }
        } else if (c === "'" && (prev === '(' || prev === ':' || prev === ';')) quoted = true;
        else {
            if (c === '(') depth += 1;
            else if (c === ')' && depth > 0) depth -= 1;
            if (!$1a8cbe20bd4985ca$var$isSpace(c)) prev = c;
        }
    }
    formats.push(str.slice(start));
    return formats;
};
const $1a8cbe20bd4985ca$var$consoleLogger = {
    type: 'logger',
    log (args) {
        this.output('log', args);
    },
    warn (args) {
        this.output('warn', args);
    },
    error (args) {
        this.output('error', args);
    },
    output (type, args) {
        console?.[type]?.apply?.(console, args);
    }
};
class $1a8cbe20bd4985ca$var$Logger {
    constructor(concreteLogger, options = {}){
        this.init(concreteLogger, options);
    }
    init(concreteLogger, options = {}) {
        this.prefix = options.prefix || 'i18next:';
        this.logger = concreteLogger || $1a8cbe20bd4985ca$var$consoleLogger;
        this.options = options;
        this.debug = options.debug;
        this.seen = new Set();
    }
    log(...args) {
        return this.forward(args, 'log', '', true);
    }
    warn(...args) {
        return this.forward(args, 'warn', '', true);
    }
    error(...args) {
        return this.forward(args, 'error', '');
    }
    deprecate(...args) {
        return this.forward(args, 'warn', 'WARNING DEPRECATED: ', true);
    }
    once(key, lvl, ...args) {
        if (!this.debug || this.seen.has(key) || this.seen.size >= 1000) return null;
        this.seen.add(key);
        return this[lvl](...args);
    }
    forward(args, lvl, prefix, debugOnly) {
        if (debugOnly && !this.debug) return null;
        args = args.map((a)=>$1a8cbe20bd4985ca$var$isString(a) ? a.replace(/[\r\n\x00-\x1F\x7F]/g, ' ') : a);
        if ($1a8cbe20bd4985ca$var$isString(args[0])) args[0] = `${prefix}${this.prefix} ${args[0]}`;
        return this.logger[lvl](args);
    }
    create(moduleName) {
        return new $1a8cbe20bd4985ca$var$Logger(this.logger, {
            prefix: `${this.prefix}:${moduleName}:`,
            ...this.options
        });
    }
    clone(options) {
        options = options || this.options;
        options.prefix = options.prefix || this.prefix;
        return new $1a8cbe20bd4985ca$var$Logger(this.logger, options);
    }
}
var $1a8cbe20bd4985ca$var$baseLogger = new $1a8cbe20bd4985ca$var$Logger();
const $1a8cbe20bd4985ca$var$onceListeners = new WeakSet();
class $1a8cbe20bd4985ca$var$EventEmitter {
    constructor(){
        this.observers = {};
    }
    on(events, listener) {
        events.split(' ').forEach((event)=>{
            if (!this.observers[event]) this.observers[event] = new Map();
            const numListeners = this.observers[event].get(listener) || 0;
            this.observers[event].set(listener, numListeners + 1);
        });
        return this;
    }
    off(events, listener) {
        (typeof events === 'string' ? events.split(' ') : [
            events
        ]).forEach((event)=>{
            if (!this.observers[event]) return;
            if (!listener) {
                delete this.observers[event];
                return;
            }
            this.observers[event].delete(listener);
            if ($1a8cbe20bd4985ca$var$onceListeners.has(listener)) this.observers[event].forEach((_, observer)=>{
                if (observer.listener === listener) this.observers[event].delete(observer);
            });
        });
    }
    once(event, listener) {
        const wrapper = (...args)=>{
            this.off(event, wrapper);
            listener(...args);
        };
        wrapper.listener = listener;
        $1a8cbe20bd4985ca$var$onceListeners.add(listener);
        this.on(event, wrapper);
        return this;
    }
    emit(event, ...args) {
        if (this.observers[event]) {
            const cloned = Array.from(this.observers[event].entries());
            cloned.forEach(([observer, numTimesAdded])=>{
                for(let i = 0; i < numTimesAdded; i++)observer(...args);
            });
        }
        if (this.observers['*']) {
            const cloned = Array.from(this.observers['*'].entries());
            cloned.forEach(([observer, numTimesAdded])=>{
                for(let i = 0; i < numTimesAdded; i++)observer(event, ...args);
            });
        }
    }
}
const $1a8cbe20bd4985ca$var$nonEmptyBundles = new WeakSet();
const $1a8cbe20bd4985ca$var$assertSeparateArguments = (method, ...args)=>{
    if (args.some((a)=>!$1a8cbe20bd4985ca$var$isString(a))) throw new TypeError(`${method}: pass language, namespace${method === 'addResource' ? ' and key' : ''} as separate strings; the dotted form ('en.translation.key') was removed in i18next v27`);
};
class $1a8cbe20bd4985ca$var$ResourceStore extends $1a8cbe20bd4985ca$var$EventEmitter {
    constructor(data, options = {
        ns: [
            'translation'
        ],
        defaultNS: 'translation'
    }, logger = $1a8cbe20bd4985ca$var$baseLogger){
        super();
        this.data = data || {};
        this.options = options;
        this.logger = logger.create('resourceStore');
        if (this.options.keySeparator === undefined) this.options.keySeparator = '.';
        if (this.options.ignoreJSONStructure === undefined) this.options.ignoreJSONStructure = true;
    }
    addNamespaces(ns) {
        if (!this.options.ns.includes(ns)) this.options.ns.push(ns);
    }
    removeNamespaces(ns) {
        const index = this.options.ns.indexOf(ns);
        if (index > -1) this.options.ns.splice(index, 1);
    }
    getResource(lng, ns, key, options = {}) {
        const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
        const ignoreJSONStructure = options.ignoreJSONStructure !== undefined ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
        let path = [
            lng,
            ns
        ];
        if (key) {
            if (Array.isArray(key)) path = [
                lng,
                ns,
                ...key
            ];
            else if ($1a8cbe20bd4985ca$var$isString(key) && keySeparator) path = [
                lng,
                ns,
                ...key.split(keySeparator)
            ];
            else path.push(key);
        }
        const result = $1a8cbe20bd4985ca$var$getPath(this.data, path);
        if (result != null || !ignoreJSONStructure || !$1a8cbe20bd4985ca$var$isString(key)) return result;
        return $1a8cbe20bd4985ca$var$deepFind(this.data?.[lng]?.[ns], key, keySeparator);
    }
    addResource(lng, ns, key, value, options = {
        silent: false
    }) {
        $1a8cbe20bd4985ca$var$assertSeparateArguments('addResource', lng, ns, key);
        const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
        let path = [
            lng,
            ns
        ];
        if (key) path = path.concat(keySeparator ? key.split(keySeparator) : key);
        this.addNamespaces(ns);
        $1a8cbe20bd4985ca$var$setPath(this.data, path, value);
        if (!options.silent) this.emit('added', lng, ns, key, value);
    }
    addResources(lng, ns, resources, options = {
        silent: false
    }) {
        $1a8cbe20bd4985ca$var$assertSeparateArguments('addResources', lng, ns);
        Object.keys(resources || {}).forEach((m)=>{
            if (m === '__proto__' || m === 'constructor') return;
            this.addResource(lng, ns, m, resources[m], {
                silent: true
            });
        });
        if (!options.silent) this.emit('added', lng, ns, resources);
    }
    addResourceBundle(lng, ns, resources, deep, overwrite, options = {
        silent: false,
        skipCopy: false
    }) {
        $1a8cbe20bd4985ca$var$assertSeparateArguments('addResourceBundle', lng, ns);
        const path = [
            lng,
            ns
        ];
        this.addNamespaces(ns);
        let pack = $1a8cbe20bd4985ca$var$getPath(this.data, path) || {};
        if (!options.skipCopy) resources = JSON.parse(JSON.stringify(resources));
        if (deep) $1a8cbe20bd4985ca$var$deepExtend(pack, resources, overwrite);
        else pack = {
            ...pack,
            ...resources
        };
        $1a8cbe20bd4985ca$var$setPath(this.data, path, pack);
        if (!options.silent) this.emit('added', lng, ns, resources);
    }
    removeResourceBundle(lng, ns) {
        if (this.hasResourceBundle(lng, ns)) delete this.data[lng][ns];
        this.removeNamespaces(ns);
        this.emit('removed', lng, ns);
    }
    hasResourceBundle(lng, ns) {
        return this.getResource(lng, ns) !== undefined;
    }
    getResourceBundle(lng, ns) {
        if (!ns) ns = this.options.defaultNS;
        return this.getResource(lng, ns);
    }
    getDataByLanguage(lng) {
        return this.data[lng];
    }
    hasLanguageSomeTranslations(lng) {
        const data = this.getDataByLanguage(lng);
        const n = data && Object.keys(data) || [];
        return !!n.find((v)=>{
            const bundle = data[v];
            if ($1a8cbe20bd4985ca$var$nonEmptyBundles.has(bundle)) return true;
            if (!bundle || Object.keys(bundle).length === 0) return false;
            if (typeof bundle === 'object') $1a8cbe20bd4985ca$var$nonEmptyBundles.add(bundle);
            return true;
        });
    }
    toJSON() {
        return this.data;
    }
}
const $1a8cbe20bd4985ca$var$PATH_KEY = Symbol('i18next/PATH_KEY');
function $1a8cbe20bd4985ca$var$createProxy() {
    const state = [];
    const handler = Object.create(null);
    let proxy;
    handler.get = (target, key)=>{
        proxy?.revoke?.();
        if (key === $1a8cbe20bd4985ca$var$PATH_KEY) return state;
        state.push(key);
        proxy = Proxy.revocable(target, handler);
        return proxy.proxy;
    };
    return Proxy.revocable(Object.create(null), handler).proxy;
}
function $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(selector, opts) {
    const { [$1a8cbe20bd4985ca$var$PATH_KEY]: path } = selector($1a8cbe20bd4985ca$var$createProxy());
    const keySeparator = opts?.keySeparator || '.';
    const nsSeparator = opts?.nsSeparator ?? ':';
    const strict = opts?.enableSelector === 'strict';
    if (path.length > 1 && nsSeparator) {
        const ns = opts?.ns;
        const nsList = strict ? Array.isArray(ns) ? ns : ns ? [
            ns
        ] : null : Array.isArray(ns) ? ns : null;
        if (nsList) {
            const candidates = strict ? nsList : nsList.length > 1 ? nsList.slice(1) : [];
            if (candidates.includes(path[0])) return `${path[0]}${nsSeparator}${path.slice(1).join(keySeparator)}`;
        }
    }
    return path.join(keySeparator);
}
const $1a8cbe20bd4985ca$var$isZeroCount = (count)=>count === 0 || typeof count === 'bigint' && !count;
const $1a8cbe20bd4985ca$var$CHILD = {};
const $1a8cbe20bd4985ca$var$shouldHandleAsObject = (res)=>!$1a8cbe20bd4985ca$var$isString(res) && typeof res !== 'boolean' && typeof res !== 'number';
class $1a8cbe20bd4985ca$var$Translator extends $1a8cbe20bd4985ca$var$EventEmitter {
    constructor(services, options = {}){
        super();
        $1a8cbe20bd4985ca$var$copy([
            'resourceStore',
            'languageUtils',
            'pluralResolver',
            'interpolator',
            'backendConnector',
            'i18nFormat',
            'utils',
            'postProcessors'
        ], services, this);
        this.options = options;
        if (this.options.keySeparator === undefined) this.options.keySeparator = '.';
        this.logger = (services.logger || $1a8cbe20bd4985ca$var$baseLogger).create('translator');
        this.checkedLoadedFor = {};
    }
    changeLanguage(lng) {
        if (lng) this.language = lng;
    }
    exists(key, o = {
        interpolation: {}
    }) {
        const opt = {
            ...o
        };
        if (key == null) return false;
        const resolved = this.resolve(key, opt);
        if (resolved?.res === undefined) return false;
        const isObject = $1a8cbe20bd4985ca$var$shouldHandleAsObject(resolved.res);
        if (opt.returnObjects === false && isObject) return false;
        return true;
    }
    extractFromKey(key, opt) {
        let nsSeparator = opt.nsSeparator !== undefined ? opt.nsSeparator : this.options.nsSeparator;
        if (nsSeparator === undefined) nsSeparator = ':';
        const keySeparator = opt.keySeparator !== undefined ? opt.keySeparator : this.options.keySeparator;
        let namespaces = opt.ns || this.options.defaultNS || [];
        const wouldCheckForNsInKey = nsSeparator && key.includes(nsSeparator);
        const seemsNaturalLanguage = wouldCheckForNsInKey && !this.options.userDefinedKeySeparator && !opt.keySeparator && !this.options.userDefinedNsSeparator && !opt.nsSeparator && !$1a8cbe20bd4985ca$var$looksLikeObjectPath(key, nsSeparator, keySeparator);
        if (wouldCheckForNsInKey && !seemsNaturalLanguage) {
            const m = key.match(this.interpolator.nestingRegexp);
            if (m && m.length > 0) return {
                key: key,
                namespaces: $1a8cbe20bd4985ca$var$isString(namespaces) ? [
                    namespaces
                ] : namespaces
            };
            const parts = key.split(nsSeparator);
            if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.includes(parts[0])) namespaces = parts.shift();
            key = parts.join(keySeparator === false ? nsSeparator : keySeparator);
        }
        return {
            key: key,
            namespaces: $1a8cbe20bd4985ca$var$isString(namespaces) ? [
                namespaces
            ] : namespaces
        };
    }
    translate(keys, o, lastKey, isChild) {
        let opt = typeof o === 'object' ? {
            ...o
        } : o;
        if (typeof opt !== 'object' && this.options.overloadTranslationOptionHandler) opt = this.options.overloadTranslationOptionHandler(arguments);
        if (typeof opt === 'object') opt = {
            ...opt
        };
        if (!opt) opt = {};
        if (keys == null) return '';
        if (typeof keys === 'function') keys = $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(keys, {
            ...this.options,
            ...opt
        });
        if (!Array.isArray(keys)) keys = [
            String(keys)
        ];
        keys = keys.map((k)=>typeof k === 'function' ? $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(k, {
                ...this.options,
                ...opt
            }) : String(k));
        const returnDetails = opt.returnDetails !== undefined ? opt.returnDetails : this.options.returnDetails;
        const keySeparator = opt.keySeparator !== undefined ? opt.keySeparator : this.options.keySeparator;
        const lookupOpt = isChild === $1a8cbe20bd4985ca$var$CHILD ? {
            ...opt,
            nsSeparator: false
        } : opt;
        const { key: key, namespaces: namespaces } = this.extractFromKey(keys[keys.length - 1], lookupOpt);
        const namespace = namespaces[namespaces.length - 1];
        let nsSeparator = opt.nsSeparator !== undefined ? opt.nsSeparator : this.options.nsSeparator;
        if (nsSeparator === undefined) nsSeparator = ':';
        const lng = opt.lng || this.language;
        const appendNamespaceToCIMode = opt.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
        if (lng?.toLowerCase() === 'cimode') {
            if (appendNamespaceToCIMode) {
                if (returnDetails) return {
                    res: `${namespace}${nsSeparator}${key}`,
                    usedKey: key,
                    exactUsedKey: key,
                    usedLng: lng,
                    usedNS: namespace,
                    usedParams: this.getUsedParamsDetails(opt)
                };
                return `${namespace}${nsSeparator}${key}`;
            }
            if (returnDetails) return {
                res: key,
                usedKey: key,
                exactUsedKey: key,
                usedLng: lng,
                usedNS: namespace,
                usedParams: this.getUsedParamsDetails(opt)
            };
            return key;
        }
        const resolved = this.resolve(keys, lookupOpt);
        let res = resolved?.res;
        const resUsedKey = resolved?.usedKey || key;
        const resExactUsedKey = resolved?.exactUsedKey || key;
        const noObject = [
            '[object Number]',
            '[object Function]',
            '[object RegExp]'
        ];
        const joinArrays = opt.joinArrays !== undefined ? opt.joinArrays : this.options.joinArrays;
        const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
        const needsPluralHandling = opt.count !== undefined && !$1a8cbe20bd4985ca$var$isString(opt.count);
        const hasDefaultValue = $1a8cbe20bd4985ca$var$Translator.hasDefaultValue(opt);
        const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, opt) : '';
        const defaultValueSuffixOrdinalFallback = opt.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, {
            ordinal: false
        }) : '';
        const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && $1a8cbe20bd4985ca$var$isZeroCount(opt.count);
        const sep = this.options.pluralSeparator;
        const otherDefaultValue = opt.defaultValue ?? (needsPluralHandling ? opt[`defaultValue${opt.ordinal ? `${sep}ordinal${sep}` : sep}other`] : undefined);
        const countDefaultValue = opt[`defaultValue${defaultValueSuffix}`] ?? opt[`defaultValue${defaultValueSuffixOrdinalFallback}`] ?? otherDefaultValue;
        const defaultValue = (needsZeroSuffixLookup ? opt[`defaultValue${sep}zero`] : undefined) ?? countDefaultValue;
        let resForObjHndl = res;
        if (handleAsObjectInI18nFormat && !res && hasDefaultValue) resForObjHndl = defaultValue;
        const handleAsObject = $1a8cbe20bd4985ca$var$shouldHandleAsObject(resForObjHndl);
        const resType = Object.prototype.toString.apply(resForObjHndl);
        const isObjectHit = handleAsObjectInI18nFormat && resForObjHndl && handleAsObject && !noObject.includes(resType) && !($1a8cbe20bd4985ca$var$isString(joinArrays) && Array.isArray(resForObjHndl));
        const objectNotReturned = isObjectHit && !opt.returnObjects && !this.options.returnObjects;
        if (objectNotReturned && this.options.returnedObjectHandler) {
            const r = this.options.returnedObjectHandler(resUsedKey, resForObjHndl, {
                ...opt,
                ns: namespaces
            });
            if (returnDetails) {
                resolved.res = r;
                resolved.usedParams = this.getUsedParamsDetails(opt);
                return resolved;
            }
            return r;
        }
        if (objectNotReturned) this.logger.warn('accessing an object - but returnObjects options is not enabled!');
        if (isObjectHit && !objectNotReturned) {
            if (keySeparator) {
                const resTypeIsArray = Array.isArray(resForObjHndl);
                const copy = resTypeIsArray ? [] : {};
                const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
                for(const m in resForObjHndl)if (Object.prototype.hasOwnProperty.call(resForObjHndl, m)) {
                    const deepKey = `${newKeyToUse}${keySeparator}${m}`;
                    const childOpt = {
                        ...opt,
                        joinArrays: false,
                        ns: namespaces
                    };
                    if (hasDefaultValue && !res) childOpt.defaultValue = $1a8cbe20bd4985ca$var$shouldHandleAsObject(defaultValue) ? defaultValue[m] : undefined;
                    copy[m] = this.translate(deepKey, childOpt, undefined, $1a8cbe20bd4985ca$var$CHILD);
                    if (copy[m] === deepKey) copy[m] = resForObjHndl[m];
                }
                res = copy;
            }
        } else if (handleAsObjectInI18nFormat && $1a8cbe20bd4985ca$var$isString(joinArrays) && Array.isArray(res)) {
            res = res.join(joinArrays);
            if (res) res = this.extendTranslation(res, keys, opt, resolved, lastKey);
        } else {
            let usedDefault = false;
            let usedKey = false;
            if (objectNotReturned) res = undefined;
            if (!this.isValidLookup(res) && hasDefaultValue && !(objectNotReturned && $1a8cbe20bd4985ca$var$shouldHandleAsObject(defaultValue))) {
                usedDefault = true;
                res = defaultValue;
            }
            if (!this.isValidLookup(res) && !(usedDefault && res === '')) {
                usedKey = true;
                res = key;
            }
            const missingKeyNoValueFallbackToKey = opt.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey;
            const resForMissing = missingKeyNoValueFallbackToKey && usedKey ? undefined : res;
            const updateMissing = hasDefaultValue && defaultValue !== res && this.options.updateMissing;
            if (!objectNotReturned && (usedKey || usedDefault || updateMissing)) {
                this.logger.log(updateMissing ? 'updateKey' : 'missingKey', lng, namespace, needsPluralHandling && !updateMissing ? `${key}${this.pluralResolver.getSuffix(lng, opt.count, opt)}` : key, updateMissing ? defaultValue : res);
                if (keySeparator && this.logger.debug) {
                    const fk = this.resolve(key, {
                        ...lookupOpt,
                        keySeparator: false
                    });
                    if (fk && fk.res) this.logger.warn('Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.');
                }
                let lngs = [];
                const fallbackLngs = this.languageUtils.getFallbackCodes(this.options.fallbackLng, opt.lng || this.language);
                if (this.options.saveMissingTo === 'fallback' && fallbackLngs && fallbackLngs[0]) for(let i = 0; i < fallbackLngs.length; i++)lngs.push(fallbackLngs[i]);
                else if (this.options.saveMissingTo === 'all') lngs = this.languageUtils.toResolveHierarchy(opt.lng || this.language);
                else lngs.push(opt.lng || this.language);
                const send = (l, k, specificDefaultValue)=>{
                    const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
                    if (this.options.missingKeyHandler) this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, opt);
                    else if (this.backendConnector?.saveMissing) this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, opt, undefined, this.utils?.hasLoadedNamespace);
                    this.emit('missingKey', l, namespace, k, res);
                };
                if (this.options.saveMissing) {
                    if (this.options.saveMissingPlurals && needsPluralHandling) lngs.forEach((language)=>{
                        const suffixes = this.pluralResolver.getSuffixes(language, opt);
                        const zeroDefaultValue = opt[`defaultValue${sep}zero`];
                        if (needsZeroSuffixLookup && zeroDefaultValue !== undefined && zeroDefaultValue !== null && !suffixes.includes(`${sep}zero`)) suffixes.push(`${sep}zero`);
                        suffixes.forEach((suffix)=>{
                            send([
                                language
                            ], key + suffix, opt[`defaultValue${suffix}`] ?? (suffix === defaultValueSuffix ? countDefaultValue : otherDefaultValue) ?? defaultValue);
                        });
                    });
                    else send(lngs, key, defaultValue);
                }
            }
            res = this.extendTranslation(res, keys, opt, resolved, lastKey);
            if (usedKey && res === key && this.options.appendNamespaceToMissingKey) res = `${namespace}${nsSeparator}${key}`;
            if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}${nsSeparator}${key}` : key, usedDefault ? res : undefined, opt);
        }
        if (returnDetails) {
            resolved.res = res;
            resolved.usedParams = this.getUsedParamsDetails(opt);
            return resolved;
        }
        return res;
    }
    extendTranslation(res, key, opt, resolved, lastKey) {
        if (this.i18nFormat?.parse) res = this.i18nFormat.parse(res, {
            ...this.options.interpolation.defaultVariables,
            ...opt
        }, opt.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, {
            resolved: resolved
        });
        else if (!opt.skipInterpolation) {
            const previous = opt.interpolation ? {
                ...this.interpolator
            } : undefined;
            try {
                if (previous) this.interpolator.init({
                    ...opt,
                    interpolation: {
                        ...this.options.interpolation,
                        ...opt.interpolation
                    }
                });
                const skipOnVariables = $1a8cbe20bd4985ca$var$isString(res) && (opt?.interpolation?.skipOnVariables !== undefined ? opt.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
                let nestBef;
                if (skipOnVariables) {
                    const nb = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
                    nestBef = nb && nb.length;
                }
                let data = opt.replace && !$1a8cbe20bd4985ca$var$isString(opt.replace) ? opt.replace : opt;
                if (this.options.interpolation.defaultVariables) data = {
                    ...this.options.interpolation.defaultVariables,
                    ...data
                };
                res = this.interpolator.interpolate(res, data, opt.lng || this.language || resolved.usedLng, opt);
                if (skipOnVariables) {
                    const na = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
                    const nestAft = na && na.length;
                    if (nestBef < nestAft) opt.nest = false;
                }
                if (!opt.lng && resolved && resolved.res) opt.lng = this.language || resolved.usedLng;
                if (opt.nest !== false) res = this.interpolator.nest(res, (...args)=>{
                    if (lastKey?.[0] === args[0] && !opt.context) {
                        this.logger.warn(`It seems you are nesting recursively key: ${args[0]} in key: ${key[0]}`);
                        return null;
                    }
                    return this.translate(...args, key);
                }, opt);
            } finally{
                if (previous) Object.assign(this.interpolator, previous);
            }
        }
        const postProcess = opt.postProcess || this.options.postProcess;
        const postProcessorNames = $1a8cbe20bd4985ca$var$isString(postProcess) ? [
            postProcess
        ] : postProcess;
        if (res != null && postProcessorNames?.length && opt.applyPostProcessor !== false) {
            const ppOptions = this.options?.postProcessPassResolved ? {
                i18nResolved: {
                    ...resolved,
                    usedParams: this.getUsedParamsDetails(opt)
                },
                ...opt
            } : opt;
            postProcessorNames.forEach((name)=>{
                const processor = this.postProcessors?.[name];
                if (!processor) {
                    this.logger.once(`postProcess:${name}`, 'warn', `postProcess: '${name}' is not registered on this i18next instance; call use() with it on this instance`);
                    return;
                }
                res = processor.process(res, key, ppOptions, this) ?? res;
            });
        }
        return res;
    }
    resolve(keys, opt = {}) {
        let found;
        let usedKey;
        let exactUsedKey;
        let usedLng;
        let usedNS;
        if ($1a8cbe20bd4985ca$var$isString(keys)) keys = [
            keys
        ];
        if (Array.isArray(keys)) keys = keys.map((k)=>typeof k === 'function' ? $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(k, {
                ...this.options,
                ...opt
            }) : k);
        keys.forEach((k)=>{
            if (this.isValidLookup(found)) return;
            const extracted = this.extractFromKey(k, opt);
            const key = extracted.key;
            usedKey = key;
            let namespaces = extracted.namespaces;
            if (this.options.fallbackNS) namespaces = namespaces.concat(this.options.fallbackNS);
            const needsPluralHandling = opt.count !== undefined && !$1a8cbe20bd4985ca$var$isString(opt.count);
            const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && $1a8cbe20bd4985ca$var$isZeroCount(opt.count);
            const needsContextHandling = opt.context !== undefined && ($1a8cbe20bd4985ca$var$isString(opt.context) || typeof opt.context === 'number') && opt.context !== '';
            const codes = opt.lngs ? opt.lngs : this.languageUtils.toResolveHierarchy(opt.lng || this.language, opt.fallbackLng);
            namespaces.forEach((ns)=>{
                if (this.isValidLookup(found)) return;
                usedNS = ns;
                if (!this.checkedLoadedFor[`${codes[0]}-${ns}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(usedNS)) {
                    this.checkedLoadedFor[`${codes[0]}-${ns}`] = true;
                    this.logger.warn(`key "${usedKey}" for languages "${codes.join(', ')}" won't get resolved as namespace "${usedNS}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
                }
                codes.forEach((code)=>{
                    if (this.isValidLookup(found)) return;
                    usedLng = code;
                    const finalKeys = [
                        key
                    ];
                    if (this.i18nFormat?.addLookupKeys) this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, opt);
                    else {
                        let pluralSuffix;
                        if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, opt.count, opt);
                        const zeroSuffix = `${this.options.pluralSeparator}zero`;
                        const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
                        if (needsPluralHandling) {
                            if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                            finalKeys.push(key + pluralSuffix);
                            if (needsZeroSuffixLookup) finalKeys.push(key + zeroSuffix);
                        }
                        if (needsContextHandling) {
                            const contextKey = `${key}${this.options.contextSeparator || '_'}${opt.context}`;
                            finalKeys.push(contextKey);
                            if (needsPluralHandling) {
                                if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                                finalKeys.push(contextKey + pluralSuffix);
                                if (needsZeroSuffixLookup) finalKeys.push(contextKey + zeroSuffix);
                            }
                        }
                        if (needsPluralHandling) {
                            const otherSuffix = `${opt.ordinal ? ordinalPrefix : this.options.pluralSeparator}other`;
                            if (pluralSuffix !== otherSuffix) {
                                if (needsContextHandling) finalKeys.unshift(`${key}${this.options.contextSeparator || '_'}${opt.context}${otherSuffix}`);
                                finalKeys.unshift(key + otherSuffix);
                            }
                        }
                    }
                    let possibleKey;
                    while(possibleKey = finalKeys.pop())if (!this.isValidLookup(found)) {
                        exactUsedKey = possibleKey;
                        found = this.getResource(code, ns, possibleKey, opt);
                    }
                });
            });
        });
        return {
            res: found,
            usedKey: usedKey,
            exactUsedKey: exactUsedKey,
            usedLng: usedLng,
            usedNS: usedNS
        };
    }
    isValidLookup(res) {
        return res !== undefined && !(!this.options.returnNull && res === null) && !(!this.options.returnEmptyString && res === '');
    }
    getResource(code, ns, key, options = {}) {
        if (this.i18nFormat?.getResource) return this.i18nFormat.getResource(code, ns, key, options);
        return this.resourceStore.getResource(code, ns, key, options);
    }
    getUsedParamsDetails(options = {}) {
        const optionsKeys = [
            'defaultValue',
            'ordinal',
            'context',
            'replace',
            'lng',
            'lngs',
            'fallbackLng',
            'ns',
            'keySeparator',
            'nsSeparator',
            'returnObjects',
            'returnDetails',
            'joinArrays',
            'postProcess',
            'interpolation'
        ];
        const useOptionsReplaceForData = options.replace && !$1a8cbe20bd4985ca$var$isString(options.replace);
        let data = useOptionsReplaceForData ? options.replace : options;
        if (useOptionsReplaceForData && typeof options.count !== 'undefined') data = {
            ...data,
            count: options.count
        };
        if (this.options.interpolation.defaultVariables) data = {
            ...this.options.interpolation.defaultVariables,
            ...data
        };
        if (!useOptionsReplaceForData) {
            data = {
                ...data
            };
            for (const key of optionsKeys)delete data[key];
        }
        return data;
    }
    static hasDefaultValue(options) {
        const prefix = 'defaultValue';
        for(const option in options){
            if (Object.prototype.hasOwnProperty.call(options, option) && option.startsWith(prefix) && undefined !== options[option]) return true;
        }
        return false;
    }
}
class $1a8cbe20bd4985ca$var$LanguageUtil {
    constructor(options, logger = $1a8cbe20bd4985ca$var$baseLogger){
        this.options = options;
        this.supportedLngs = this.options.supportedLngs || false;
        this.logger = logger.create('languageUtils');
        this.resolveHierarchyCache = {};
        this.formattedCodes = new Map();
    }
    clearCache() {
        this.resolveHierarchyCache = {};
        this.formattedCodes.clear();
    }
    getScriptPartFromCode(code) {
        code = $1a8cbe20bd4985ca$var$getCleanedCode(code);
        if (!code || !code.includes('-')) return null;
        const p = code.split('-');
        if (p.length === 2) return null;
        p.pop();
        if (p[p.length - 1].toLowerCase() === 'x') return null;
        return this.formatLanguageCode(p.join('-'));
    }
    getLanguagePartFromCode(code) {
        code = $1a8cbe20bd4985ca$var$getCleanedCode(code);
        if (!code) return code;
        if (!code.includes('-')) return this.formatLanguageCode(code);
        const p = code.split('-');
        return this.formatLanguageCode(p[0]);
    }
    formatLanguageCode(code) {
        if (!$1a8cbe20bd4985ca$var$isString(code)) return code;
        let formatted = this.formattedCodes.get(code);
        if (formatted !== undefined) return formatted;
        formatted = this.formatUncached(code);
        if (this.formattedCodes.size >= 1000) this.formattedCodes.clear();
        this.formattedCodes.set(code, formatted);
        return formatted;
    }
    formatUncached(code) {
        const hasSubtags = code.includes('-');
        if (hasSubtags || this.options.cleanCode !== false) {
            let canonical;
            try {
                canonical = Intl.getCanonicalLocales(code)[0];
            } catch (e) {}
            if (canonical && (hasSubtags || canonical.toLowerCase() === code.toLowerCase())) return this.options.lowerCaseLng ? canonical.toLowerCase() : canonical;
            if (canonical) return code.toLowerCase();
        }
        return this.options.lowerCaseLng || this.options.cleanCode && !hasSubtags ? code.toLowerCase() : code;
    }
    isSupportedCode(code) {
        if (this.options.load === 'languageOnly' || this.options.nonExplicitSupportedLngs) code = this.getLanguagePartFromCode(code);
        if (!this.supportedLngs || !this.supportedLngs.length) return true;
        if (!Array.isArray(this.supportedLngs)) return this.supportedLngs.includes(code);
        const formatted = this.formatLanguageCode(code);
        return this.supportedLngs.some((supportedLng)=>this.formatLanguageCode(supportedLng) === formatted);
    }
    getBestMatchFromCodes(codes) {
        if (!codes) return null;
        let found;
        codes.forEach((code)=>{
            if (found) return;
            const cleanedLng = this.formatLanguageCode(code);
            if (!this.options.supportedLngs || this.isSupportedCode(cleanedLng)) found = cleanedLng;
        });
        if (!found && this.options.supportedLngs) codes.forEach((code)=>{
            if (found) return;
            const lngScOnly = this.getScriptPartFromCode(code);
            if (this.isSupportedCode(lngScOnly)) return found = lngScOnly;
            const lngOnly = this.getLanguagePartFromCode(code);
            if (this.isSupportedCode(lngOnly)) return found = lngOnly;
            found = this.options.supportedLngs.map((supportedLng)=>this.formatLanguageCode(supportedLng)).find((supportedLng)=>{
                if (supportedLng === lngOnly) return true;
                if (!supportedLng.includes('-') && !lngOnly.includes('-')) return false;
                if (supportedLng.includes('-') && !lngOnly.includes('-') && supportedLng.slice(0, supportedLng.indexOf('-')) === lngOnly) return true;
                return false;
            });
        });
        if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
        return found;
    }
    getFallbackCodes(fallbacks, code) {
        if (!fallbacks) return [];
        if (typeof fallbacks === 'function') fallbacks = fallbacks(code);
        if ($1a8cbe20bd4985ca$var$isString(fallbacks)) fallbacks = [
            fallbacks
        ];
        if (Array.isArray(fallbacks)) return fallbacks;
        const getOwnFallback = (key)=>Object.prototype.hasOwnProperty.call(fallbacks, key) ? fallbacks[key] : undefined;
        if (!code) return getOwnFallback('default') || [];
        let found = getOwnFallback(code);
        if (!found) found = getOwnFallback(this.getScriptPartFromCode(code));
        if (!found) found = getOwnFallback(this.formatLanguageCode(code));
        if (!found) found = getOwnFallback(this.getLanguagePartFromCode(code));
        if (!found) found = getOwnFallback('default');
        return found || [];
    }
    toResolveHierarchy(code, fallbackCode) {
        const fallbackLng = this.options.fallbackLng;
        const fallbackLngKey = Array.isArray(fallbackLng) ? fallbackLng.join('|') : fallbackLng;
        if (fallbackLngKey !== this._cachedFallbackLng) {
            this.resolveHierarchyCache = {};
            this._cachedFallbackLng = fallbackLngKey;
        }
        const hasCacheableFallback = fallbackCode === undefined || fallbackCode === false || $1a8cbe20bd4985ca$var$isString(fallbackCode);
        const usesUncacheableOptionsFallback = fallbackCode === undefined && typeof this.options.fallbackLng === 'function';
        const cacheable = $1a8cbe20bd4985ca$var$isString(code) && hasCacheableFallback && !usesUncacheableOptionsFallback;
        let cacheKey = null;
        if (cacheable) {
            let fallbackCacheKey;
            if (fallbackCode === undefined) fallbackCacheKey = 'undefined';
            else if (fallbackCode === false) fallbackCacheKey = 'boolean:false';
            else fallbackCacheKey = `string:${fallbackCode}`;
            cacheKey = `${code.length}:${code}|${fallbackCacheKey}`;
        }
        if (cacheKey !== null) {
            const cached = this.resolveHierarchyCache[cacheKey];
            if (cached !== undefined) return cached.slice();
        }
        const fallbackCodes = this.getFallbackCodes((fallbackCode === false ? [] : fallbackCode) || this.options.fallbackLng || [], code);
        const codes = [];
        const addCode = (c)=>{
            if (!c) return;
            if (this.isSupportedCode(c)) codes.push(c);
            else this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
        };
        if ($1a8cbe20bd4985ca$var$isString(code) && (code.includes('-') || code.includes('_'))) {
            if (this.options.load !== 'languageOnly') addCode(this.formatLanguageCode(code));
            if (this.options.load !== 'languageOnly' && this.options.load !== 'currentOnly') addCode(this.getScriptPartFromCode(code));
            if (this.options.load !== 'currentOnly') addCode(this.getLanguagePartFromCode(code));
        } else if ($1a8cbe20bd4985ca$var$isString(code)) addCode(this.formatLanguageCode(code));
        fallbackCodes.forEach((fc)=>{
            const formattedFc = this.formatLanguageCode(fc);
            if (!codes.includes(formattedFc)) addCode(formattedFc);
        });
        if (cacheKey !== null) {
            if (Object.keys(this.resolveHierarchyCache).length >= 1000) this.resolveHierarchyCache = {};
            this.resolveHierarchyCache[cacheKey] = codes;
            return codes.slice();
        }
        return codes;
    }
}
const $1a8cbe20bd4985ca$var$suffixesOrder = {
    zero: 0,
    one: 1,
    two: 2,
    few: 3,
    many: 4,
    other: 5
};
const $1a8cbe20bd4985ca$var$dummyRule = {
    select: (count)=>count === 1 ? 'one' : 'other',
    resolvedOptions: ()=>({
            pluralCategories: [
                'one',
                'other'
            ]
        })
};
class $1a8cbe20bd4985ca$var$PluralResolver {
    constructor(languageUtils, options = {}, logger = $1a8cbe20bd4985ca$var$baseLogger){
        this.languageUtils = languageUtils;
        this.options = options;
        this.logger = logger.create('pluralResolver');
        this.pluralRulesCache = {};
    }
    clearCache() {
        this.pluralRulesCache = {};
    }
    getRule(code, options = {}) {
        const cleanedCode = $1a8cbe20bd4985ca$var$getCleanedCode(code === 'dev' ? 'en' : code);
        const type = options.ordinal ? 'ordinal' : 'cardinal';
        const cacheKey = JSON.stringify({
            cleanedCode: cleanedCode,
            type: type
        });
        if (cacheKey in this.pluralRulesCache) return this.pluralRulesCache[cacheKey];
        let rule;
        try {
            rule = new Intl.PluralRules(cleanedCode, {
                type: type
            });
        } catch (err) {
            if (typeof Intl === 'undefined') {
                this.logger.error('No Intl support, please use an Intl polyfill!');
                return $1a8cbe20bd4985ca$var$dummyRule;
            }
            if (!code.match(/-|_/)) return $1a8cbe20bd4985ca$var$dummyRule;
            const lngPart = this.languageUtils.getLanguagePartFromCode(code);
            rule = this.getRule(lngPart, options);
        }
        if (Object.keys(this.pluralRulesCache).length >= 1000) this.pluralRulesCache = {};
        this.pluralRulesCache[cacheKey] = rule;
        return rule;
    }
    needsPlural(code, options = {}) {
        let rule = this.getRule(code, options);
        if (!rule) rule = this.getRule('dev', options);
        return rule?.resolvedOptions().pluralCategories.length > 1;
    }
    getPluralFormsOfKey(code, key, options = {}) {
        return this.getSuffixes(code, options).map((suffix)=>`${key}${suffix}`);
    }
    getSuffixes(code, options = {}) {
        let rule = this.getRule(code, options);
        if (!rule) rule = this.getRule('dev', options);
        if (!rule) return [];
        return rule.resolvedOptions().pluralCategories.sort((pluralCategory1, pluralCategory2)=>$1a8cbe20bd4985ca$var$suffixesOrder[pluralCategory1] - $1a8cbe20bd4985ca$var$suffixesOrder[pluralCategory2]).map((pluralCategory)=>`${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${pluralCategory}`);
    }
    getSuffix(code, count, options = {}) {
        const rule = this.getRule(code, options);
        if (rule) {
            const n = typeof count === 'bigint' ? Number(count) : count;
            return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${rule.select(n)}`;
        }
        this.logger.warn(`no plural rule found for: ${code}`);
        return this.getSuffix('dev', count, options);
    }
}
const $1a8cbe20bd4985ca$var$deepFindWithDefaults = (data, defaultData, key, keySeparator = '.', ignoreJSONStructure = true)=>{
    let path = $1a8cbe20bd4985ca$var$getPathWithDefaults(data, defaultData, key);
    if (path == null && ignoreJSONStructure && $1a8cbe20bd4985ca$var$isString(key)) {
        path = $1a8cbe20bd4985ca$var$deepFind(data, key, keySeparator);
        if (path === undefined) path = $1a8cbe20bd4985ca$var$deepFind(defaultData, key, keySeparator);
    }
    return path;
};
const $1a8cbe20bd4985ca$var$escapeNestingOptionsValue = (value)=>$1a8cbe20bd4985ca$var$makeString(value).replace(/["'\\&<>\u0000-\u001f]/g, (c)=>`\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const $1a8cbe20bd4985ca$var$countStarts = (value, marks)=>{
    if ($1a8cbe20bd4985ca$var$isString(value)) {
        let n = 0;
        marks.forEach((m)=>{
            for(let i = value.indexOf(m); i !== -1; i = value.indexOf(m, i + 1))n += 1;
        });
        return n;
    }
    if (value && typeof value === 'object') return Object.values(value).reduce((n, v)=>n + $1a8cbe20bd4985ca$var$countStarts(v, marks), 0);
    return 0;
};
class $1a8cbe20bd4985ca$var$Interpolator {
    constructor(options = {}, logger = $1a8cbe20bd4985ca$var$baseLogger){
        this.logger = logger.create('interpolator');
        this.options = options;
        this.format = options?.interpolation?.format || ((value)=>value);
        this.init(options);
    }
    init(options = {}) {
        if (!options.interpolation) options.interpolation = {
            escapeValue: true
        };
        const { escape: escape$1, escapeValue: escapeValue, useRawValueToEscape: useRawValueToEscape, prefix: prefix, suffix: suffix, formatSeparator: formatSeparator, unescapeSuffix: unescapeSuffix, unescapePrefix: unescapePrefix, nestingPrefix: nestingPrefix, nestingSuffix: nestingSuffix, nestingOptionsSeparator: nestingOptionsSeparator, maxReplaces: maxReplaces, alwaysFormat: alwaysFormat } = options.interpolation;
        this.escape = escape$1 !== undefined ? escape$1 : $1a8cbe20bd4985ca$var$escape;
        this.escapeValue = escapeValue !== undefined ? escapeValue : true;
        this.useRawValueToEscape = useRawValueToEscape !== undefined ? useRawValueToEscape : false;
        this.prefix = prefix ? $1a8cbe20bd4985ca$var$regexEscape(prefix) : '{{';
        this.suffix = suffix ? $1a8cbe20bd4985ca$var$regexEscape(suffix) : '}}';
        this.formatSeparator = formatSeparator || ',';
        this.unescapePrefix = unescapeSuffix ? '' : unescapePrefix ? $1a8cbe20bd4985ca$var$regexEscape(unescapePrefix) : '-';
        this.unescapeSuffix = this.unescapePrefix ? '' : unescapeSuffix ? $1a8cbe20bd4985ca$var$regexEscape(unescapeSuffix) : '';
        this.prefixText = prefix || '{{';
        this.nestingPrefixText = nestingPrefix || '$t(';
        this.nestingPrefix = $1a8cbe20bd4985ca$var$regexEscape(nestingPrefix || '$t(');
        this.nestingSuffix = $1a8cbe20bd4985ca$var$regexEscape(nestingSuffix || ')');
        this.nestingOptionsSeparator = nestingOptionsSeparator || ',';
        this.maxReplaces = maxReplaces || 1000;
        this.alwaysFormat = alwaysFormat !== undefined ? alwaysFormat : false;
        this.resetRegExp();
    }
    reset() {
        if (this.options) this.init(this.options);
    }
    resetRegExp() {
        const getOrResetRegExp = (existingRegExp, pattern)=>{
            if (existingRegExp?.source === pattern) {
                existingRegExp.lastIndex = 0;
                return existingRegExp;
            }
            return new RegExp(pattern, 'g');
        };
        this.regexp = getOrResetRegExp(this.regexp, `${this.prefix}(?:(.+?)${this.suffix}|.+)`);
        this.regexpUnescape = getOrResetRegExp(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(?:(.+?)${this.unescapeSuffix}${this.suffix}|.+)`);
        this.nestingRegexp = getOrResetRegExp(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']|"[^"]*"|'[^']*'|\\((?:[^()"']|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`);
    }
    interpolate(str, data, lng, options, escape) {
        let match;
        let value;
        let replaces;
        const original = str;
        const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
        const handleFormat = (key)=>{
            if (!key.includes(this.formatSeparator)) {
                const path = $1a8cbe20bd4985ca$var$deepFindWithDefaults(data, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
                return this.alwaysFormat ? this.format(path, undefined, lng, {
                    ...options,
                    ...data,
                    interpolationkey: key
                }) : path;
            }
            const p = key.split(this.formatSeparator);
            const k = p.shift().trim();
            const f = p.join(this.formatSeparator).trim();
            return this.format($1a8cbe20bd4985ca$var$deepFindWithDefaults(data, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
                ...options,
                ...data,
                interpolationkey: k
            });
        };
        if (this.logger.debug && typeof str === 'string' && /\$t\([^)]*\{[^}]*\{\{-/.test(str)) this.logger.warn("nesting options string contains a variable inserted unescaped with {{- }}: if its value is attacker-controlled it can inject additional nesting options (e.g. redirect lng/ns). Use {{var}} there, which is escaped for the options, or sanitise untrusted input before passing it to t().");
        const missingInterpolationHandler = options?.missingInterpolationHandler || this.options.missingInterpolationHandler;
        const skipOnVariables = options?.interpolation?.skipOnVariables !== undefined ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
        if ($1a8cbe20bd4985ca$var$isString(str) && !str.includes(this.prefixText)) return str;
        this.resetRegExp();
        if (!escape) {
            escape = (val)=>this.escapeValue ? this.escape(val) : val;
            if ($1a8cbe20bd4985ca$var$isString(str) && str.includes(this.nestingPrefixText)) {
                const nestingRegexp = new RegExp(this.nestingRegexp);
                const optionsRegexp = new RegExp(`${$1a8cbe20bd4985ca$var$regexEscape(this.nestingOptionsSeparator)}[ ]*{`);
                let out = '';
                let lastEnd = 0;
                let nesting;
                while(nesting = nestingRegexp.exec(str)){
                    const inner = nesting.index + this.nestingPrefixText.length;
                    const opts = optionsRegexp.exec(nesting[1]);
                    const start = opts ? inner + opts.index + opts[0].length - 1 : -1;
                    const end = inner + nesting[1].lastIndexOf('}') + 1;
                    if (start !== -1 && end > start && !str.startsWith(this.prefixText, start)) {
                        out += this.interpolate(str.slice(lastEnd, start), data, lng, options, escape) + str.slice(start, end);
                        lastEnd = end;
                    }
                }
                if (lastEnd) return out + this.interpolate(str.slice(lastEnd), data, lng, options, escape);
            }
        }
        const todos = [
            {
                regex: this.regexpUnescape,
                safeValue: (val)=>val
            },
            {
                regex: this.regexp,
                safeValue: escape
            }
        ];
        const unescapedValues = [];
        let shift = 0;
        todos.forEach((todo)=>{
            replaces = 0;
            todo.regex.lastIndex = 0;
            while(match = todo.regex.exec(str)){
                if (match[1] === undefined) continue;
                const at = match.index - shift;
                const written = unescapedValues.find(([start, end])=>at >= start && at < end);
                if (written) {
                    todo.regex.lastIndex = written[1] + shift;
                    continue;
                }
                const matchedVar = match[1].trim();
                const matchEnd = todo.regex.lastIndex;
                value = handleFormat(matchedVar);
                todo.regex.lastIndex = matchEnd;
                let fromHandler = false;
                if (value === undefined) {
                    if (typeof missingInterpolationHandler === 'function') {
                        const temp = missingInterpolationHandler(str, match, options);
                        todo.regex.lastIndex = matchEnd;
                        value = $1a8cbe20bd4985ca$var$isString(temp) ? temp : '';
                        fromHandler = true;
                    } else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar.split(this.formatSeparator)[0].trim())) value = '';
                    else if (skipOnVariables) {
                        if (this.logger.debug) this.logger.once(`${original}\u0000${match[0]}`, 'warn', `missed to pass in variable ${matchedVar} for interpolating ${original}`);
                        value = match[0];
                        continue;
                    } else {
                        this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
                        value = '';
                    }
                } else if (!$1a8cbe20bd4985ca$var$isString(value) && !this.useRawValueToEscape) value = $1a8cbe20bd4985ca$var$makeString(value);
                const safeValue = $1a8cbe20bd4985ca$var$makeString(todo.safeValue(value, fromHandler));
                str = str.slice(0, match.index) + safeValue + str.slice(match.index + match[0].length);
                if (skipOnVariables) {
                    if (todo.regex === this.regexpUnescape) unescapedValues.push([
                        match.index,
                        match.index + safeValue.length
                    ]);
                    else shift += safeValue.length - match[0].length;
                    todo.regex.lastIndex = matchEnd + safeValue.length - match[0].length;
                } else todo.regex.lastIndex = 0;
                replaces++;
                if (replaces >= this.maxReplaces) break;
            }
        });
        return str;
    }
    nest(str, fc, options = {}) {
        let match;
        let value;
        let clonedOptions;
        const handleHasOptions = (key, inheritedOptions)=>{
            const sep = this.nestingOptionsSeparator;
            if (!key.includes(sep)) return key;
            const c = key.split(new RegExp(`${$1a8cbe20bd4985ca$var$regexEscape(sep)}[ ]*{`));
            const template = `{${c[1]}`;
            key = c[0];
            let optionsString;
            const parse = (escape)=>{
                optionsString = this.interpolate(template, inheritedOptions, options.lng, options, escape);
                const matchedSingleQuotes = optionsString.match(/'/g);
                const matchedDoubleQuotes = optionsString.match(/"/g);
                if ((matchedSingleQuotes?.length ?? 0) % 2 === 0 && !matchedDoubleQuotes || (matchedDoubleQuotes?.length ?? 0) % 2 !== 0) optionsString = optionsString.replace(/'/g, '"');
                return JSON.parse(optionsString);
            };
            try {
                const parsed = parse($1a8cbe20bd4985ca$var$escapeNestingOptionsValue);
                const verbatim = Object.keys(parsed).filter((k)=>k.startsWith('defaultValue') || k === 'joinArrays');
                if (verbatim.length) {
                    const fill = this.escapeValue ? (val)=>$1a8cbe20bd4985ca$var$escapeNestingOptionsValue(this.escape(val)) : $1a8cbe20bd4985ca$var$escapeNestingOptionsValue;
                    const escaped = this.escapeValue ? parse(fill) : parsed;
                    const skipOnVariables = options.interpolation?.skipOnVariables ?? this.options.interpolation.skipOnVariables;
                    const marks = [
                        this.prefixText,
                        this.nestingPrefixText
                    ];
                    const digit = [
                        '1',
                        '2',
                        '3'
                    ].find((d)=>!marks.some((m)=>m.includes(d)));
                    const literal = skipOnVariables && verbatim.some((k)=>$1a8cbe20bd4985ca$var$countStarts(escaped[k], marks) > 0) && parse((val, fromHandler)=>fromHandler ? fill(val) : digit);
                    verbatim.forEach((k)=>{
                        if (literal && $1a8cbe20bd4985ca$var$countStarts(escaped[k], marks) > $1a8cbe20bd4985ca$var$countStarts(literal[k], marks)) {
                            this.logger.warn(`a value in the nesting options of ${key} adds a placeholder or a nesting to ${k}, which is left out`);
                            delete parsed[k];
                        } else parsed[k] = escaped[k];
                    });
                }
                clonedOptions = inheritedOptions ? {
                    ...inheritedOptions,
                    ...parsed
                } : parsed;
            } catch (e) {
                this.logger.warn(`failed parsing options string in nesting for key ${key}`, e);
                return `${key}${sep}${optionsString}`;
            }
            return key;
        };
        if ($1a8cbe20bd4985ca$var$isString(str) && !str.includes(this.nestingPrefixText)) return str;
        const nestingRegexp = new RegExp(this.nestingRegexp);
        let out = '';
        let lastEnd = 0;
        while(match = nestingRegexp.exec(str)){
            let formatters = [];
            clonedOptions = {
                ...options
            };
            clonedOptions = clonedOptions.replace && !$1a8cbe20bd4985ca$var$isString(clonedOptions.replace) ? clonedOptions.replace : clonedOptions;
            clonedOptions.applyPostProcessor = false;
            delete clonedOptions.defaultValue;
            const optionsStart = match[1].indexOf('{');
            const optionsEnd = match[1].lastIndexOf('}') + 1;
            const keyEndIndex = optionsStart > -1 && optionsEnd > optionsStart ? optionsEnd : match[1].indexOf(this.formatSeparator);
            if (keyEndIndex !== -1) {
                formatters = $1a8cbe20bd4985ca$var$splitFormats(match[1].slice(keyEndIndex), this.formatSeparator).map((elem)=>elem.trim()).filter(Boolean);
                match[1] = match[1].slice(0, keyEndIndex);
            }
            value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
            if (value && match[0] === str && !$1a8cbe20bd4985ca$var$isString(value)) return value;
            if (!$1a8cbe20bd4985ca$var$isString(value)) value = $1a8cbe20bd4985ca$var$makeString(value);
            if (!value) {
                this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
                value = '';
            }
            if (formatters.length) value = formatters.reduce((v, f)=>this.format(v, f, options.lng, {
                    ...options,
                    interpolationkey: match[1].trim()
                }), value.trim());
            out += str.slice(lastEnd, match.index) + $1a8cbe20bd4985ca$var$makeString(value);
            lastEnd = nestingRegexp.lastIndex;
            this.regexp.lastIndex = 0;
        }
        return lastEnd ? out + str.slice(lastEnd) : str;
    }
}
const $1a8cbe20bd4985ca$var$parseFormatStr = (formatStr)=>{
    const trimmed = formatStr.trim();
    let formatName = trimmed.toLowerCase();
    const formatOptions = {};
    const openIdx = trimmed.indexOf('(');
    if (openIdx > -1) {
        formatName = trimmed.slice(0, openIdx).toLowerCase().trim();
        const closeIdx = trimmed.lastIndexOf(')');
        const optStr = closeIdx > openIdx ? trimmed.slice(openIdx + 1, closeIdx) : trimmed.slice(openIdx + 1);
        if (formatName === 'currency' && !optStr.includes(':')) {
            if (!formatOptions.currency) formatOptions.currency = optStr.trim();
        } else if (formatName === 'relativetime' && !optStr.includes(':')) {
            if (!formatOptions.range) formatOptions.range = optStr.trim();
        } else {
            const opts = optStr.split(';');
            opts.forEach((opt)=>{
                if (opt) {
                    const [key, ...rest] = opt.split(':');
                    const val = rest.join(':').trim().replace(/^'+|'+$/g, '');
                    const trimmedKey = key.trim();
                    if (!formatOptions[trimmedKey]) formatOptions[trimmedKey] = val;
                    if (val === 'false') formatOptions[trimmedKey] = false;
                    if (val === 'true') formatOptions[trimmedKey] = true;
                    if (!isNaN(val) && val.trim() !== '') formatOptions[trimmedKey] = parseFloat(val);
                }
            });
        }
    }
    return {
        formatName: formatName,
        formatOptions: formatOptions
    };
};
const $1a8cbe20bd4985ca$var$cachedFormattersLimit = 1000;
const $1a8cbe20bd4985ca$var$createCachedFormatter = (fn)=>{
    const cache = new Map();
    return (v, l, o)=>{
        let optForCache = o;
        if (o?.interpolationkey && o[o.interpolationkey] !== undefined) optForCache = {
            ...o,
            [o.interpolationkey]: undefined
        };
        let key;
        try {
            key = l + JSON.stringify(optForCache);
        } catch (e) {
            return fn($1a8cbe20bd4985ca$var$getCleanedCode(l), o)(v);
        }
        let frm = cache.get(key);
        if (!frm) {
            frm = fn($1a8cbe20bd4985ca$var$getCleanedCode(l), o);
            if (cache.size >= $1a8cbe20bd4985ca$var$cachedFormattersLimit) cache.delete(cache.keys().next().value);
            cache.set(key, frm);
        }
        return frm(v);
    };
};
const $1a8cbe20bd4985ca$var$createNonCachedFormatter = (fn)=>(v, l, o)=>fn($1a8cbe20bd4985ca$var$getCleanedCode(l), o)(v);
class $1a8cbe20bd4985ca$var$Formatter {
    constructor(options = {}){
        this.logger = $1a8cbe20bd4985ca$var$baseLogger.create('formatter');
        this.options = options;
        this.init(options);
    }
    init(services, options = {
        interpolation: {}
    }) {
        if (services?.logger?.create) this.logger = services.logger.create('formatter');
        this.formatSeparator = options.interpolation.formatSeparator || ',';
        const cf = options.cacheInBuiltFormats ? $1a8cbe20bd4985ca$var$createCachedFormatter : $1a8cbe20bd4985ca$var$createNonCachedFormatter;
        this.formats = {
            number: cf((lng, opt)=>{
                const formatter = new Intl.NumberFormat(lng, {
                    ...opt
                });
                return (val)=>formatter.format(val);
            }),
            currency: cf((lng, opt)=>{
                const formatter = new Intl.NumberFormat(lng, {
                    ...opt,
                    style: 'currency'
                });
                return (val)=>formatter.format(val);
            }),
            datetime: cf((lng, opt)=>{
                const formatter = new Intl.DateTimeFormat(lng, {
                    ...opt
                });
                return (val)=>formatter.format(val);
            }),
            relativetime: cf((lng, opt)=>{
                const formatter = new Intl.RelativeTimeFormat(lng, {
                    ...opt
                });
                return (val)=>formatter.format(val, opt.range || 'day');
            }),
            list: cf((lng, opt)=>{
                const formatter = new Intl.ListFormat(lng, {
                    ...opt
                });
                return (val)=>formatter.format(val);
            })
        };
    }
    add(name, fc) {
        this.formats[name.toLowerCase().trim()] = fc;
    }
    addCached(name, fc) {
        this.formats[name.toLowerCase().trim()] = $1a8cbe20bd4985ca$var$createCachedFormatter(fc);
    }
    format(value, format, lng, options = {}) {
        if (!format) return value;
        if (value == null) return value;
        const formats = $1a8cbe20bd4985ca$var$splitFormats(format, this.formatSeparator);
        const result = formats.reduce((mem, f)=>{
            const { formatName: formatName, formatOptions: formatOptions } = $1a8cbe20bd4985ca$var$parseFormatStr(f);
            if (this.formats[formatName]) {
                let formatted = mem;
                try {
                    const valOptions = options?.formatParams?.[options.interpolationkey] || {};
                    const l = valOptions.locale || valOptions.lng || options.locale || options.lng || lng;
                    formatted = this.formats[formatName](mem, l, {
                        ...formatOptions,
                        ...options,
                        ...valOptions
                    });
                } catch (error) {
                    this.logger.warn(error);
                }
                return formatted;
            } else this.logger.warn(`there was no format function for ${formatName}`);
            return mem;
        }, value);
        return result;
    }
}
const $1a8cbe20bd4985ca$var$maxFailedLoads = 1000;
const $1a8cbe20bd4985ca$var$removePending = (q, name)=>{
    if (q.pending[name] !== undefined) {
        delete q.pending[name];
        q.pendingCount--;
    }
};
class $1a8cbe20bd4985ca$var$Connector extends $1a8cbe20bd4985ca$var$EventEmitter {
    constructor(backend, store, services, options = {}){
        super();
        this.backend = backend;
        this.store = store;
        this.services = services;
        this.languageUtils = services.languageUtils;
        this.options = options;
        this.logger = (services.logger || $1a8cbe20bd4985ca$var$baseLogger).create('backendConnector');
        this.waitingReads = [];
        this.maxParallelReads = options.maxParallelReads || 10;
        this.readingCalls = 0;
        this.maxRetries = options.maxRetries >= 0 ? options.maxRetries : 5;
        this.retryTimeout = options.retryTimeout >= 1 ? options.retryTimeout : 350;
        this.state = {};
        this.failed = new Set();
        this.queue = [];
        this.backend?.init?.(services, options.backend, options);
        this.callbackApi = $1a8cbe20bd4985ca$var$callbackApiOf(this.backend);
        if (this.backend && this.callbackApi === undefined && (this.backend.read || this.backend.create)) this.logger.deprecate('backend: set callbackApi to declare the calling convention (true: read(language, namespace, callback) and create(languages, namespace, key, fallbackValue, callback, options); false: both return a promise or a value); guessing it from the number of parameters is deprecated');
    }
    queueLoad(languages, namespaces, options, callback) {
        const toLoad = {};
        const pending = {};
        const toLoadLanguages = {};
        const toLoadNamespaces = {};
        languages.forEach((lng)=>{
            let hasAllNamespaces = true;
            namespaces.forEach((ns)=>{
                const name = `${lng}|${ns}`;
                if (!options.reload && this.store.hasResourceBundle(lng, ns)) this.state[name] = 2;
                else if (!options.reload && this.state[name] < 0) ;
                else if (this.state[name] === 1) {
                    if (pending[name] === undefined) pending[name] = true;
                } else {
                    this.state[name] = 1;
                    hasAllNamespaces = false;
                    if (pending[name] === undefined) pending[name] = true;
                    if (toLoad[name] === undefined) toLoad[name] = true;
                    if (toLoadNamespaces[ns] === undefined) toLoadNamespaces[ns] = true;
                }
            });
            if (!hasAllNamespaces) toLoadLanguages[lng] = true;
        });
        if (Object.keys(toLoad).length || Object.keys(pending).length) this.queue.push({
            pending: pending,
            pendingCount: Object.keys(pending).length,
            loaded: {},
            errors: [],
            callback: callback
        });
        return {
            toLoad: Object.keys(toLoad),
            pending: Object.keys(pending),
            toLoadLanguages: Object.keys(toLoadLanguages),
            toLoadNamespaces: Object.keys(toLoadNamespaces)
        };
    }
    loaded(name, err, data) {
        const s = name.split('|');
        const lng = s[0];
        const ns = s[1];
        if (err) this.emit('failedLoading', lng, ns, err);
        if (!err && data) this.store.addResourceBundle(lng, ns, data, undefined, undefined, {
            skipCopy: true
        });
        this.state[name] = err ? -1 : 2;
        if (err && data) this.state[name] = 0;
        this.failed.delete(name);
        if (err) {
            this.failed.add(name);
            if (this.failed.size > $1a8cbe20bd4985ca$var$maxFailedLoads) {
                const oldest = this.failed.values().next().value;
                this.failed.delete(oldest);
                if (this.state[oldest] < 1) delete this.state[oldest];
            }
        }
        const loaded = {};
        const thrown = [];
        this.queue.forEach((q)=>{
            $1a8cbe20bd4985ca$var$pushPath(q.loaded, [
                lng
            ], ns);
            $1a8cbe20bd4985ca$var$removePending(q, name);
            if (err) q.errors.push(err);
            if (q.pendingCount === 0 && !q.done) {
                Object.keys(q.loaded).forEach((l)=>{
                    if (!Object.prototype.hasOwnProperty.call(loaded, l)) loaded[l] = {};
                    const loadedKeys = q.loaded[l];
                    if (loadedKeys.length) loadedKeys.forEach((n)=>{
                        if (loaded[l][n] === undefined) loaded[l][n] = true;
                    });
                });
                q.done = true;
                try {
                    if (q.errors.length) q.callback(q.errors);
                    else q.callback();
                } catch (e) {
                    thrown.push(e);
                }
            }
        });
        this.queue = this.queue.filter((q)=>!q.done);
        this.emit('loaded', loaded);
        if (thrown.length) throw thrown[0];
    }
    read(lng, ns, fcName, tried = 0, wait = this.retryTimeout, callback) {
        if (!lng.length) return callback(null, {});
        if (this.readingCalls >= this.maxParallelReads) {
            this.waitingReads.push({
                lng: lng,
                ns: ns,
                fcName: fcName,
                tried: tried,
                wait: wait,
                callback: callback
            });
            return;
        }
        this.readingCalls++;
        const resolver = (err, data)=>{
            this.readingCalls--;
            if (this.waitingReads.length > 0) {
                const next = this.waitingReads.shift();
                this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
            }
            if (err && data && tried < this.maxRetries) {
                setTimeout(()=>{
                    this.read(lng, ns, fcName, tried + 1, wait * 2, callback);
                }, wait);
                return;
            }
            callback(err, data);
        };
        const fc = this.backend[fcName].bind(this.backend);
        if (this.callbackApi === false || this.callbackApi === undefined && fc.length === 2) {
            let r;
            try {
                r = fc(lng, ns);
            } catch (err) {
                resolver(err);
                return;
            }
            if (r && typeof r.then === 'function') r.then((data)=>resolver(null, data), resolver);
            else resolver(null, r);
            return;
        }
        return fc(lng, ns, resolver);
    }
    prepareLoading(languages, namespaces, options = {}, callback) {
        if (!this.backend) {
            this.logger.warn('No backend was added via i18next.use. Will not load resources.');
            return callback && callback();
        }
        if ($1a8cbe20bd4985ca$var$isString(languages)) languages = this.languageUtils.toResolveHierarchy(languages);
        if ($1a8cbe20bd4985ca$var$isString(namespaces)) namespaces = [
            namespaces
        ];
        const toLoad = this.queueLoad(languages, namespaces, options, callback);
        if (!toLoad.toLoad.length) {
            if (!toLoad.pending.length) callback();
            return null;
        }
        let thrown;
        toLoad.toLoad.forEach((name)=>{
            try {
                this.loadOne(name);
            } catch (e) {
                if (!thrown) thrown = {
                    error: e
                };
            }
        });
        if (thrown) throw thrown.error;
    }
    load(languages, namespaces, callback) {
        this.prepareLoading(languages, namespaces, {}, callback);
    }
    reload(languages, namespaces, callback) {
        this.prepareLoading(languages, namespaces, {
            reload: true
        }, callback);
    }
    loadOne(name, prefix = '') {
        const s = name.split('|');
        const lng = s[0];
        const ns = s[1];
        this.read(lng, ns, 'read', undefined, undefined, (err, data)=>{
            if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
            if (!err && data) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data);
            this.loaded(name, err, data);
        });
    }
    saveMissing(languages, namespace, key, fallbackValue, isUpdate, options = {}, clb = ()=>{}, hasLoadedNamespace = this.newestCloneHasLoadedNamespace || this.services?.utils?.hasLoadedNamespace) {
        if (hasLoadedNamespace && !hasLoadedNamespace(namespace)) {
            this.logger.warn(`did not save key "${key}" as the namespace "${namespace}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
            return;
        }
        if (key === undefined || key === null || key === '') return;
        if (this.backend?.create) {
            const opts = {
                ...options,
                isUpdate: isUpdate
            };
            const fc = this.backend.create.bind(this.backend);
            if (this.callbackApi === false || this.callbackApi === undefined && fc.length < 6) try {
                let r;
                if (this.callbackApi === false || fc.length === 5) r = fc(languages, namespace, key, fallbackValue, opts);
                else r = fc(languages, namespace, key, fallbackValue);
                if (r && typeof r.then === 'function') r.then((data)=>clb(null, data)).catch(clb);
                else clb(null, r);
            } catch (err) {
                clb(err);
            }
            else fc(languages, namespace, key, fallbackValue, clb, opts);
        }
        if (!languages || !languages[0]) return;
        this.store.addResource(languages[0], namespace, key, fallbackValue);
    }
}
const $1a8cbe20bd4985ca$var$get = ()=>({
        debug: false,
        initAsync: true,
        ns: [
            'translation'
        ],
        defaultNS: [
            'translation'
        ],
        fallbackLng: false,
        fallbackNS: false,
        supportedLngs: false,
        nonExplicitSupportedLngs: false,
        load: 'all',
        preload: false,
        keySeparator: '.',
        nsSeparator: ':',
        pluralSeparator: '_',
        contextSeparator: '_',
        enableSelector: false,
        partialBundledLanguages: false,
        saveMissing: false,
        updateMissing: false,
        saveMissingTo: 'fallback',
        saveMissingPlurals: true,
        missingKeyHandler: false,
        missingInterpolationHandler: false,
        postProcess: false,
        postProcessPassResolved: false,
        returnNull: false,
        returnEmptyString: false,
        returnObjects: false,
        joinArrays: false,
        returnedObjectHandler: false,
        parseMissingKeyHandler: false,
        appendNamespaceToMissingKey: false,
        appendNamespaceToCIMode: false,
        overloadTranslationOptionHandler: (args)=>{
            let ret = {};
            if (typeof args[1] === 'object') ret = args[1];
            if ($1a8cbe20bd4985ca$var$isString(args[1])) ret.defaultValue = args[1];
            if ($1a8cbe20bd4985ca$var$isString(args[2])) ret.tDescription = args[2];
            if (typeof args[2] === 'object' || typeof args[3] === 'object') {
                const options = args[3] || args[2];
                Object.keys(options).forEach((key)=>{
                    ret[key] = options[key];
                });
            }
            return ret;
        },
        interpolation: {
            escapeValue: true,
            prefix: '{{',
            suffix: '}}',
            formatSeparator: ',',
            unescapePrefix: '-',
            nestingPrefix: '$t(',
            nestingSuffix: ')',
            nestingOptionsSeparator: ',',
            maxReplaces: 1000,
            skipOnVariables: true
        },
        cacheInBuiltFormats: true
    });
const $1a8cbe20bd4985ca$var$transformOptions = (options)=>{
    if ($1a8cbe20bd4985ca$var$isString(options.ns)) options.ns = [
        options.ns
    ];
    if ($1a8cbe20bd4985ca$var$isString(options.fallbackLng)) options.fallbackLng = [
        options.fallbackLng
    ];
    if ($1a8cbe20bd4985ca$var$isString(options.fallbackNS)) options.fallbackNS = [
        options.fallbackNS
    ];
    if (options.supportedLngs && !options.supportedLngs.includes('cimode')) options.supportedLngs = options.supportedLngs.concat([
        'cimode'
    ]);
    return options;
};
const $1a8cbe20bd4985ca$var$noop = ()=>{};
const $1a8cbe20bd4985ca$var$withDefaults = (options)=>{
    const defOpts = $1a8cbe20bd4985ca$var$get();
    const merged = {
        ...defOpts,
        ...options
    };
    merged.interpolation = {
        ...defOpts.interpolation,
        ...options.interpolation
    };
    if (typeof merged.overloadTranslationOptionHandler !== 'function') merged.overloadTranslationOptionHandler = defOpts.overloadTranslationOptionHandler;
    return merged;
};
const $1a8cbe20bd4985ca$var$configuredLanguageCodes = (options)=>{
    const codes = [].concat(options.supportedLngs || [], options.preload || []);
    codes.push(...Object.keys(options.resources || {}));
    const fallbackLng = options.fallbackLng;
    if ($1a8cbe20bd4985ca$var$isString(fallbackLng) || Array.isArray(fallbackLng)) codes.push(...[].concat(fallbackLng));
    else if (fallbackLng && typeof fallbackLng === 'object') Object.keys(fallbackLng).forEach((code)=>{
        if (code !== 'default') codes.push(code);
        codes.push(...[].concat(fallbackLng[code]));
    });
    return codes;
};
const $1a8cbe20bd4985ca$var$isRefusedLanguageCode = (i18n, code)=>{
    if (!$1a8cbe20bd4985ca$var$isString(code) || $1a8cbe20bd4985ca$export$a484d9ed6f6ca1a3(code) || i18n.configuredLngs?.has(code)) return false;
    i18n.logger.once(`lng:${code}`, 'warn', `refused the language code '${code.slice(0, 64)}' from lng, changeLanguage(), the language detector, loadLanguages(), loadResources() or reloadResources(): it is not configured and has other characters than letters, digits, '-', '_', '@' and '.' (or '..', or more than 128). List it in supportedLngs to use it`);
    return true;
};
const $1a8cbe20bd4985ca$var$maxAddedLanguages = 1000;
const $1a8cbe20bd4985ca$var$keepRecentAddedLanguages = (i18n, preload)=>{
    const added = preload.filter((code)=>!i18n.configuredLngs?.has(code));
    if (added.length <= $1a8cbe20bd4985ca$var$maxAddedLanguages) return preload;
    const dropped = new Set(added.slice(0, added.length - $1a8cbe20bd4985ca$var$maxAddedLanguages));
    return preload.filter((code)=>!dropped.has(code));
};
const $1a8cbe20bd4985ca$var$appendHierarchy = (i18n, toLoad, lng)=>{
    if (!lng || lng === 'cimode') return;
    i18n.services.languageUtils.toResolveHierarchy(lng).forEach((l)=>{
        if (l !== 'cimode' && !toLoad.includes(l)) toLoad.push(l);
    });
};
const $1a8cbe20bd4985ca$var$bindMemberFunctions = (inst)=>{
    const mems = Object.getOwnPropertyNames(Object.getPrototypeOf(inst));
    mems.forEach((mem)=>{
        if (typeof inst[mem] === 'function') inst[mem] = inst[mem].bind(inst);
    });
};
class $1a8cbe20bd4985ca$var$I18n extends $1a8cbe20bd4985ca$var$EventEmitter {
    constructor(options = {}, callback){
        super();
        this.userOptions = $1a8cbe20bd4985ca$var$transformOptions(options);
        this.options = $1a8cbe20bd4985ca$var$withDefaults(this.userOptions);
        this.services = {
            postProcessors: Object.create(null)
        };
        this.logger = new $1a8cbe20bd4985ca$var$Logger(null, this.options);
        this.modules = {
            external: []
        };
        $1a8cbe20bd4985ca$var$bindMemberFunctions(this);
        if (callback && !this.isInitialized && !options.isClone) {
            if (!this.userOptions.initAsync) {
                this.init(options, callback);
                return this;
            }
            setTimeout(()=>{
                this.init(options, callback);
            }, 0);
        }
    }
    init(options = {}, callback) {
        this.isInitializing = true;
        if (typeof options === 'function') {
            callback = options;
            options = {};
        }
        if (options.defaultNS == null && options.ns) {
            if ($1a8cbe20bd4985ca$var$isString(options.ns)) options.defaultNS = options.ns;
            else if (!options.ns.includes('translation')) options.defaultNS = options.ns[0];
        }
        $1a8cbe20bd4985ca$var$transformOptions(options);
        const userOptions = {
            ...this.userOptions,
            ...options
        };
        this.options = $1a8cbe20bd4985ca$var$withDefaults({
            ...this.options,
            ...options
        });
        if (userOptions.keySeparator !== undefined) this.options.userDefinedKeySeparator = userOptions.keySeparator;
        if (userOptions.nsSeparator !== undefined) this.options.userDefinedNsSeparator = userOptions.nsSeparator;
        if (!this.options.isClone) this.configuredLngs = new Set([
            ...this.configuredLngs || [],
            ...$1a8cbe20bd4985ca$var$configuredLanguageCodes(userOptions)
        ]);
        const createClassOnDemand = (ClassOrObject)=>{
            if (!ClassOrObject) return null;
            if (typeof ClassOrObject === 'function') return new ClassOrObject();
            return ClassOrObject;
        };
        if (!this.options.isClone) {
            this.logger.init(createClassOnDemand(this.modules.logger), this.options);
            const { logger: logger } = this;
            this.pendingWarnings?.forEach((msg)=>this.logger.warn(msg));
            this.pendingWarnings = undefined;
            let formatter;
            if (this.modules.formatter) formatter = this.modules.formatter;
            else formatter = $1a8cbe20bd4985ca$var$Formatter;
            const lu = new $1a8cbe20bd4985ca$var$LanguageUtil(this.options, logger);
            this.store = new $1a8cbe20bd4985ca$var$ResourceStore(this.options.resources, this.options, logger);
            const s = this.services;
            s.logger = logger;
            s.resourceStore = this.store;
            s.languageUtils = lu;
            s.pluralResolver = new $1a8cbe20bd4985ca$var$PluralResolver(lu, {
                prepend: this.options.pluralSeparator
            }, logger);
            if (formatter) {
                s.formatter = createClassOnDemand(formatter);
                if (s.formatter.init) s.formatter.init(s, this.options);
                this.options.interpolation.format = s.formatter.format.bind(s.formatter);
            }
            s.interpolator = new $1a8cbe20bd4985ca$var$Interpolator(this.options, logger);
            s.utils = {
                hasLoadedNamespace: this.hasLoadedNamespace.bind(this),
                reloadResources: this.reloadResources.bind(this)
            };
            s.backendConnector = new $1a8cbe20bd4985ca$var$Connector(createClassOnDemand(this.modules.backend), s.resourceStore, s, this.options);
            s.backendConnector.on('*', (event, ...args)=>{
                this.emit(event, ...args);
            });
            if (this.modules.languageDetector) {
                s.languageDetector = createClassOnDemand(this.modules.languageDetector);
                if (s.languageDetector.init) s.languageDetector.init(s, this.options.detection, this.options);
                if (s.languageDetector.async && $1a8cbe20bd4985ca$var$callbackApiOf(s.languageDetector) === undefined) this.logger.deprecate('languageDetector: set callbackApi to declare how the async detect() answers (true: detect(callback); false: detect() returns a promise); guessing it from the number of parameters is deprecated');
            }
            if (this.modules.i18nFormat) {
                s.i18nFormat = createClassOnDemand(this.modules.i18nFormat);
                if (s.i18nFormat.init) s.i18nFormat.init(this);
            }
            this.translator = new $1a8cbe20bd4985ca$var$Translator(this.services, this.options);
            this.translator.on('*', (event, ...args)=>{
                this.emit(event, ...args);
            });
            this.modules.external.forEach((m)=>{
                if (m.init) m.init(this);
            });
        }
        this.format = this.options.interpolation.format;
        if (!callback) callback = $1a8cbe20bd4985ca$var$noop;
        if (this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
            const codes = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
            if (codes.length > 0 && codes[0] !== 'dev') this.options.lng = codes[0];
        }
        if (!this.services.languageDetector && !this.options.lng) this.logger.warn('init: no languageDetector is used and no lng is defined');
        const storeApi = [
            'getResource',
            'hasResourceBundle',
            'getResourceBundle',
            'getDataByLanguage'
        ];
        storeApi.forEach((fcName)=>{
            this[fcName] = (...args)=>this.store[fcName](...args);
        });
        const storeApiChained = [
            'addResource',
            'addResources',
            'addResourceBundle',
            'removeResourceBundle'
        ];
        storeApiChained.forEach((fcName)=>{
            this[fcName] = (...args)=>{
                this.store[fcName](...args);
                return this;
            };
        });
        const deferred = $1a8cbe20bd4985ca$var$defer();
        const load = ()=>{
            const finish = (err, t)=>{
                this.isInitializing = false;
                if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn('init: i18next is already initialized. You should call init just once!');
                this.isInitialized = true;
                if (!this.options.isClone) this.logger.log('initialized', this.options);
                this.emit('initialized', this.options);
                deferred.resolve(t);
                callback(err, t);
            };
            if ((this.languages || this.isLanguageChangingTo) && !this.isInitialized) return finish(null, this.t.bind(this));
            this.changeLanguage(this.options.lng, finish);
        };
        if (this.options.resources || !this.options.initAsync) load();
        else setTimeout(load, 0);
        return deferred;
    }
    loadResources(language, callback = $1a8cbe20bd4985ca$var$noop) {
        let usedCallback = callback;
        const usedLng = $1a8cbe20bd4985ca$var$isString(language) && !$1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, language) ? language : this.language;
        if (typeof language === 'function') usedCallback = language;
        if (!this.options.resources || this.options.partialBundledLanguages) {
            if (usedLng?.toLowerCase() === 'cimode' && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
            const toLoad = [];
            const append = (lng)=>$1a8cbe20bd4985ca$var$appendHierarchy(this, toLoad, lng);
            if (!usedLng) {
                const fallbacks = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
                fallbacks.forEach((l)=>append(l));
            } else append(usedLng);
            this.options.preload?.forEach?.((l)=>append(l));
            this.services.backendConnector.load(toLoad, this.options.ns, (e)=>{
                if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
                usedCallback(e);
            });
        } else usedCallback(null);
    }
    reloadResources(lngs, ns, callback) {
        const deferred = $1a8cbe20bd4985ca$var$defer();
        if (typeof lngs === 'function') {
            callback = lngs;
            lngs = undefined;
        }
        if (typeof ns === 'function') {
            callback = ns;
            ns = undefined;
        }
        if (!lngs) {
            const requested = Object.keys(this.services.backendConnector.state).map((name)=>name.split('|')[0]);
            lngs = [
                ...new Set([
                    ...this.languages || [],
                    ...requested
                ])
            ].filter((l)=>l !== 'cimode');
        } else if ($1a8cbe20bd4985ca$var$isString(lngs)) {
            if ($1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, lngs)) lngs = [];
        } else lngs = lngs.filter((l)=>!$1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, l));
        if (!ns) ns = this.options.ns;
        if (!callback) callback = $1a8cbe20bd4985ca$var$noop;
        this.services.backendConnector.reload(lngs, ns, (err)=>{
            deferred.resolve();
            callback(err);
        });
        return deferred;
    }
    use(module) {
        if (!module) throw new Error('You are passing an undefined module! Please check the object you are passing to i18next.use()');
        if (!module.type) throw new Error('You are passing a wrong module! Please check the object you are passing to i18next.use()');
        const setModule = (type)=>{
            if (this.modules[type] && this.modules[type] !== module) {
                const msg = `use: this ${type} replaces the ${type} passed to an earlier use() call; only one ${type} is used per instance`;
                if (this.isInitializing || this.isInitialized) this.logger.warn(msg);
                else (this.pendingWarnings = this.pendingWarnings || []).push(msg);
            }
            this.modules[type] = module;
        };
        if (module.type === 'backend') setModule('backend');
        if (module.type === 'logger' || module.log && module.warn && module.error) this.modules.logger = module;
        if (module.type === 'languageDetector') setModule('languageDetector');
        if (module.type === 'i18nFormat') setModule('i18nFormat');
        if (module.type === 'postProcessor') this.services.postProcessors[module.name] = module;
        if (module.type === 'formatter') setModule('formatter');
        if (module.type === '3rdParty') this.modules.external.push(module);
        return this;
    }
    hydrate(resources, lng) {
        if (this.options.isClone) return this;
        if (!this.services.resourceStore) {
            this.logger.warn('hydrate: call init() first, the instance has no resource store yet');
            return this;
        }
        if (resources && !this.initializedStoreOnce) {
            this.services.resourceStore.data = resources;
            Object.values(resources).forEach((lngResources)=>{
                Object.keys(lngResources).forEach((ns)=>{
                    if (!this.options.ns.includes(ns)) this.options.ns.push(ns);
                });
            });
            this.initializedStoreOnce = true;
            this.isInitialized = true;
        }
        if (lng && !this.initializedLanguageOnce) {
            this.changeLanguage(lng);
            this.initializedLanguageOnce = true;
        }
        return this;
    }
    setResolvedLanguage(l) {
        if (!l || !this.languages) return;
        if ([
            'cimode',
            'dev'
        ].includes(l)) return;
        for(let li = 0; li < this.languages.length; li++){
            const lngInLngs = this.languages[li];
            if ([
                'cimode',
                'dev'
            ].includes(lngInLngs)) continue;
            if (this.store.hasLanguageSomeTranslations(lngInLngs)) {
                this.resolvedLanguage = lngInLngs;
                break;
            }
        }
        if (!this.resolvedLanguage && !this.languages.includes(l) && this.store.hasLanguageSomeTranslations(l)) {
            this.resolvedLanguage = l;
            this.languages.unshift(l);
        }
    }
    changeLanguage(lng, callback) {
        this.isLanguageChangingTo = lng;
        const deferred = $1a8cbe20bd4985ca$var$defer();
        this.emit('languageChanging', lng);
        const setLngProps = (l)=>{
            this.language = l;
            this.languages = this.services.languageUtils.toResolveHierarchy(l);
            this.resolvedLanguage = undefined;
            this.setResolvedLanguage(l);
        };
        const done = (err, l)=>{
            if (l) {
                if (this.isLanguageChangingTo === lng) {
                    setLngProps(l);
                    this.translator.changeLanguage(l);
                    this.isLanguageChangingTo = undefined;
                    this.emit('languageChanged', l);
                    this.logger.log('languageChanged', l);
                }
            } else this.isLanguageChangingTo = undefined;
            deferred.resolve((...args)=>this.t(...args));
            if (callback) callback(err, (...args)=>this.t(...args));
        };
        const setLng = (lngs)=>{
            if (!lng && !lngs && this.services.languageDetector) lngs = [];
            const { supportedLngs: supportedLngs } = this.options;
            if (lngs && !supportedLngs) {
                const accepted = [].concat(lngs).filter((c)=>!$1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, c));
                if (accepted.length < [].concat(lngs).length) lngs = accepted;
            }
            const fl = $1a8cbe20bd4985ca$var$isString(lngs) ? lngs : lngs && lngs[0];
            let l = this.store.hasLanguageSomeTranslations(fl) ? fl : this.services.languageUtils.getBestMatchFromCodes($1a8cbe20bd4985ca$var$isString(lngs) ? [
                lngs
            ] : lngs);
            if (supportedLngs && $1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, l)) l = this.services.languageUtils.getBestMatchFromCodes([]);
            if (l) {
                if (!this.language) setLngProps(l);
                if (!this.translator.language) this.translator.changeLanguage(l);
                this.services.languageDetector?.cacheUserLanguage?.(l);
            }
            this.loadResources(l, (err)=>{
                done(err, l);
            });
        };
        if (!lng && this.services.languageDetector && !this.services.languageDetector.async) setLng(this.services.languageDetector.detect());
        else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
            const callbackApi = $1a8cbe20bd4985ca$var$callbackApiOf(this.services.languageDetector);
            if (callbackApi === false || callbackApi === undefined && this.services.languageDetector.detect.length === 0) this.services.languageDetector.detect().then(setLng);
            else this.services.languageDetector.detect(setLng);
        } else setLng(lng);
        return deferred;
    }
    getFixedT(lng, ns, keyPrefix, fixedOpts) {
        const scopeNs = fixedOpts?.scopeNs;
        const fixedT = (key, opts, ...rest)=>{
            let o;
            if (typeof opts !== 'object') o = this.options.overloadTranslationOptionHandler([
                key,
                opts
            ].concat(rest));
            else o = {
                ...opts
            };
            o.lng = o.lng || fixedT.lng;
            o.lngs = o.lngs || fixedT.lngs;
            const explicitCallNs = o.ns !== undefined && o.ns !== null;
            o.ns = o.ns || fixedT.ns;
            if (o.keyPrefix !== '') o.keyPrefix = o.keyPrefix || keyPrefix || fixedT.keyPrefix;
            const selectorOpts = {
                ...this.options,
                ...o
            };
            if (Array.isArray(scopeNs) && !explicitCallNs) selectorOpts.ns = scopeNs;
            if (typeof o.keyPrefix === 'function') o.keyPrefix = $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(o.keyPrefix, selectorOpts);
            const keySeparator = this.options.keySeparator || '.';
            let resultKey;
            if (o.keyPrefix && Array.isArray(key)) resultKey = key.map((k)=>{
                if (typeof k === 'function') k = $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(k, selectorOpts);
                return `${o.keyPrefix}${keySeparator}${k}`;
            });
            else {
                if (typeof key === 'function') key = $1a8cbe20bd4985ca$export$ec2cccc18ab4c2ae(key, selectorOpts);
                resultKey = o.keyPrefix ? `${o.keyPrefix}${keySeparator}${key}` : key;
            }
            return this.t(resultKey, o);
        };
        if ($1a8cbe20bd4985ca$var$isString(lng)) fixedT.lng = lng;
        else fixedT.lngs = lng;
        fixedT.ns = ns;
        fixedT.keyPrefix = keyPrefix;
        return fixedT;
    }
    t(...args) {
        if (!this.translator) {
            this.logger.warn('t: called before init(); returning an empty string');
            return '';
        }
        return this.translator.translate(...args);
    }
    exists(...args) {
        return this.translator?.exists(...args);
    }
    setDefaultNamespace(ns) {
        this.options.defaultNS = ns;
        if (this.translator?.options) this.translator.options.defaultNS = ns;
    }
    hasLoadedNamespace(ns, options = {}) {
        if (!this.isInitialized) {
            this.logger.warn('hasLoadedNamespace: i18next was not initialized', this.languages);
            return false;
        }
        if (!this.languages || !this.languages.length) {
            this.logger.warn('hasLoadedNamespace: i18n.languages were undefined or empty', this.languages);
            return false;
        }
        const lng = options.lng || this.resolvedLanguage || this.languages[0];
        const fallbackLng = this.options ? this.options.fallbackLng : false;
        const lastLng = this.languages[this.languages.length - 1];
        if (lng.toLowerCase() === 'cimode') return true;
        const loadNotPending = (l, n)=>{
            const loadState = this.services.backendConnector.state[`${l}|${n}`];
            return loadState === -1 || loadState === 0 || loadState === 2;
        };
        if (options.precheck) {
            const preResult = options.precheck(this, loadNotPending);
            if (preResult !== undefined) return preResult;
        }
        if (this.hasResourceBundle(lng, ns)) return true;
        if (!this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages) return true;
        const { languageUtils: languageUtils } = this.services;
        const loadLng = !options.lng ? lng : languageUtils.isSupportedCode(lng) && languageUtils.toResolveHierarchy(lng, false)[0];
        if ((!loadLng || loadNotPending(loadLng, ns)) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
        return false;
    }
    loadNamespaces(ns, callback) {
        const deferred = $1a8cbe20bd4985ca$var$defer();
        if (!this.options.ns || !this.services.backendConnector) {
            if (callback) callback();
            return Promise.resolve();
        }
        if ($1a8cbe20bd4985ca$var$isString(ns)) ns = [
            ns
        ];
        ns.forEach((n)=>{
            if (!this.options.ns.includes(n)) this.options.ns.push(n);
        });
        this.loadResources((err)=>{
            deferred.resolve();
            if (callback) callback(err);
        });
        return deferred;
    }
    loadLanguages(lngs, callback) {
        const deferred = $1a8cbe20bd4985ca$var$defer();
        if ($1a8cbe20bd4985ca$var$isString(lngs)) lngs = [
            lngs
        ];
        const preloaded = this.options.preload || [];
        const newLngs = lngs.filter((lng)=>!preloaded.includes(lng) && !$1a8cbe20bd4985ca$var$isRefusedLanguageCode(this, lng) && this.services.languageUtils.isSupportedCode(lng));
        if (!newLngs.length) {
            if (callback) callback();
            return Promise.resolve();
        }
        this.options.preload = $1a8cbe20bd4985ca$var$keepRecentAddedLanguages(this, preloaded.concat(newLngs));
        const done = (err)=>{
            deferred.resolve();
            if (callback) callback(err);
        };
        if (this.options.resources && !this.options.partialBundledLanguages) {
            done(null);
            return deferred;
        }
        const toLoad = [];
        newLngs.forEach((lng)=>$1a8cbe20bd4985ca$var$appendHierarchy(this, toLoad, lng));
        this.services.backendConnector.load(toLoad, this.options.ns, (err)=>{
            if (!err && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
            done(err);
        });
        return deferred;
    }
    dir(lng) {
        if (!lng) lng = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language);
        if (!lng) return 'ltr';
        try {
            const l = new Intl.Locale(lng);
            if (l && l.getTextInfo) {
                const ti = l.getTextInfo();
                if (ti && ti.direction) return ti.direction;
            }
        } catch (e) {}
        const rtlLngs = [
            'ar',
            'shu',
            'sqr',
            'ssh',
            'xaa',
            'yhd',
            'yud',
            'aao',
            'abh',
            'abv',
            'acm',
            'acq',
            'acw',
            'acx',
            'acy',
            'adf',
            'ads',
            'aeb',
            'aec',
            'afb',
            'ajp',
            'apc',
            'apd',
            'arb',
            'arq',
            'ars',
            'ary',
            'arz',
            'auz',
            'avl',
            'ayh',
            'ayl',
            'ayn',
            'ayp',
            'bbz',
            'pga',
            'he',
            'iw',
            'ps',
            'pbt',
            'pbu',
            'pst',
            'prp',
            'prd',
            'ug',
            'ur',
            'ydd',
            'yds',
            'yih',
            'ji',
            'yi',
            'hbo',
            'men',
            'xmn',
            'fa',
            'jpr',
            'peo',
            'pes',
            'prs',
            'dv',
            'sam',
            'ckb'
        ];
        const languageUtils = this.services?.languageUtils || new $1a8cbe20bd4985ca$var$LanguageUtil($1a8cbe20bd4985ca$var$get());
        if (lng.toLowerCase().indexOf('-latn') > 1) return 'ltr';
        return rtlLngs.includes(languageUtils.getLanguagePartFromCode(lng)?.toLowerCase()) || lng.toLowerCase().indexOf('-arab') > 1 ? 'rtl' : 'ltr';
    }
    static createInstance(options = {}, callback) {
        const instance = new $1a8cbe20bd4985ca$var$I18n(options, callback);
        instance.createInstance = $1a8cbe20bd4985ca$var$I18n.createInstance;
        return instance;
    }
    cloneInstance(options = {}, callback = $1a8cbe20bd4985ca$var$noop) {
        const forkResourceStore = options.forkResourceStore;
        if (forkResourceStore) {
            options = {
                ...options
            };
            delete options.forkResourceStore;
        }
        const mergedOptions = {
            ...this.options,
            preload: false,
            ...options,
            isClone: true
        };
        const clone = new $1a8cbe20bd4985ca$var$I18n(mergedOptions);
        clone.logger = options.debug !== undefined || options.prefix !== undefined ? this.logger.clone(options) : this.logger;
        const membersToCopy = [
            'store',
            'language'
        ];
        membersToCopy.forEach((m)=>{
            clone[m] = this[m];
        });
        clone.services = {
            ...this.services
        };
        clone.services.postProcessors = Object.create(this.services.postProcessors);
        clone.services.utils = {
            ...clone.services.utils,
            hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone),
            reloadResources: clone.reloadResources.bind(clone)
        };
        if (forkResourceStore) {
            const copyData = (obj)=>{
                const copied = Array.isArray(obj) ? [
                    ...obj
                ] : {
                    ...obj
                };
                Object.keys(copied).forEach((k)=>{
                    if (copied[k] && typeof copied[k] === 'object') copied[k] = copyData(copied[k]);
                });
                return copied;
            };
            const clonedData = copyData(this.store.data);
            clone.store = new $1a8cbe20bd4985ca$var$ResourceStore(clonedData, mergedOptions, this.logger);
            clone.services.resourceStore = clone.store;
        }
        if (options.interpolation) {
            const defOpts = $1a8cbe20bd4985ca$var$get();
            const mergedInterpolation = {
                ...defOpts.interpolation,
                ...this.options.interpolation,
                ...options.interpolation
            };
            const mergedForInterpolator = {
                ...mergedOptions,
                interpolation: mergedInterpolation
            };
            clone.services.interpolator = new $1a8cbe20bd4985ca$var$Interpolator(mergedForInterpolator, this.logger);
        }
        clone.configuredLngs = new Set([
            ...this.configuredLngs || [],
            ...$1a8cbe20bd4985ca$var$configuredLanguageCodes(options)
        ]);
        clone.translator = new $1a8cbe20bd4985ca$var$Translator(clone.services, mergedOptions);
        clone.translator.on('*', (event, ...args)=>{
            clone.emit(event, ...args);
        });
        clone.init(mergedOptions, callback);
        clone.translator.options = mergedOptions;
        clone.translator.backendConnector.newestCloneHasLoadedNamespace = clone.hasLoadedNamespace.bind(clone);
        return clone;
    }
    toJSON() {
        return {
            options: this.options,
            store: this.store,
            language: this.language,
            languages: this.languages,
            resolvedLanguage: this.resolvedLanguage
        };
    }
}
const $1a8cbe20bd4985ca$export$2e2bcd8739ae039 = $1a8cbe20bd4985ca$var$I18n.createInstance();
const $1a8cbe20bd4985ca$export$99152e8d49ca4e7d = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.createInstance;
const $1a8cbe20bd4985ca$export$147ec2801e896265 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.dir;
const $1a8cbe20bd4985ca$export$2cd8252107eb640b = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.init;
const $1a8cbe20bd4985ca$export$d3d08d944062d7e = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.loadResources;
const $1a8cbe20bd4985ca$export$a5d9bf5d83fcab09 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.reloadResources;
const $1a8cbe20bd4985ca$export$1f96ae73734a86cc = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.use;
const $1a8cbe20bd4985ca$export$61465194746e7fd2 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.changeLanguage;
const $1a8cbe20bd4985ca$export$f90d180fc7da3b3b = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.getFixedT;
const $1a8cbe20bd4985ca$export$625550452a3fa3ec = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.t;
const $1a8cbe20bd4985ca$export$f7e9f41ea797a17 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.exists;
const $1a8cbe20bd4985ca$export$2b4b218e406d2d00 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.setDefaultNamespace;
const $1a8cbe20bd4985ca$export$93d9ee97c1ad3f31 = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.hasLoadedNamespace;
const $1a8cbe20bd4985ca$export$83be934b53fff43b = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.loadNamespaces;
const $1a8cbe20bd4985ca$export$8cd7e7a54fa865bc = $1a8cbe20bd4985ca$export$2e2bcd8739ae039.loadLanguages;


const { slice: $65e377f790d01bf6$var$slice, forEach: $65e377f790d01bf6$var$forEach } = [];
function $65e377f790d01bf6$var$defaults(obj) {
    $65e377f790d01bf6$var$forEach.call($65e377f790d01bf6$var$slice.call(arguments, 1), (source)=>{
        if (source) {
            for(const prop in source)if (obj[prop] === undefined) obj[prop] = source[prop];
        }
    });
    return obj;
}
// A value from the URL or a cookie as written by `encodeURIComponent` or `URLSearchParams`
// (`sr%40latin` → `sr@latin`); a value that is not valid percent-encoding stays as it is.
function $65e377f790d01bf6$var$decode(value) {
    try {
        return decodeURIComponent(value);
    } catch (e) {
        return value;
    }
}
// The shape of a language code that i18next accepts from outside since 26.7 (the rule of its exported
// isSafeLanguageCode): letters, digits, `-`, `_`, `@` and `.` (no `..`), at most 128 characters, not a
// prototype key. It is not a BCP 47 check, so `en_US` and `sr@latin` pass. Markup, quotes, spaces,
// slashes and `=` do not, so a detected language cannot break out of `<html lang="...">`; the XSS
// patterns this replaces missed values like `<b>x</b>` or `" onmouseover="x()`.
function $65e377f790d01bf6$var$isSafeLanguageCode(code) {
    return typeof code === 'string' && /^[A-Za-z0-9_@.-]{1,128}$/.test(code) && code.indexOf('..') < 0 && [
        '__proto__',
        'constructor',
        'prototype'
    ].indexOf(code) < 0;
}
// eslint-disable-next-line no-control-regex
const $65e377f790d01bf6$var$fieldContentRegExp = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/;
const $65e377f790d01bf6$var$serializeCookie = (name, val, options = {
    path: '/'
})=>{
    const opt = options;
    const value = encodeURIComponent(val);
    let str = `${name}=${value}`;
    if (opt.maxAge > 0) {
        const maxAge = opt.maxAge - 0;
        if (Number.isNaN(maxAge)) throw new Error('maxAge should be a Number');
        str += `; Max-Age=${Math.floor(maxAge)}`;
    }
    if (opt.domain) {
        if (!$65e377f790d01bf6$var$fieldContentRegExp.test(opt.domain)) throw new TypeError('option domain is invalid');
        str += `; Domain=${opt.domain}`;
    }
    if (opt.path) {
        if (!$65e377f790d01bf6$var$fieldContentRegExp.test(opt.path)) throw new TypeError('option path is invalid');
        str += `; Path=${opt.path}`;
    }
    if (opt.expires) {
        if (typeof opt.expires.toUTCString !== 'function') throw new TypeError('option expires is invalid');
        str += `; Expires=${opt.expires.toUTCString()}`;
    }
    if (opt.httpOnly) str += '; HttpOnly';
    if (opt.secure) str += '; Secure';
    if (opt.sameSite) {
        const sameSite = typeof opt.sameSite === 'string' ? opt.sameSite.toLowerCase() : opt.sameSite;
        switch(sameSite){
            case true:
                str += '; SameSite=Strict';
                break;
            case 'lax':
                str += '; SameSite=Lax';
                break;
            case 'strict':
                str += '; SameSite=Strict';
                break;
            case 'none':
                str += '; SameSite=None';
                break;
            default:
                throw new TypeError('option sameSite is invalid');
        }
    }
    if (opt.partitioned) str += '; Partitioned';
    return str;
};
const $65e377f790d01bf6$var$cookie = {
    create (name, value, minutes, domain, options = {
        path: '/',
        sameSite: 'strict'
    }) {
        const cookieOptions = {
            ...options
        };
        if (minutes) cookieOptions.expires = new Date(Date.now() + minutes * 60000);
        if (domain) cookieOptions.domain = domain;
        document.cookie = $65e377f790d01bf6$var$serializeCookie(name, value, cookieOptions);
    },
    read (name) {
        const nameEQ = `${name}=`;
        const ca = document.cookie.split(';');
        for(let i = 0; i < ca.length; i++){
            let c = ca[i];
            while(c.charAt(0) === ' ')c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return $65e377f790d01bf6$var$decode(c.substring(nameEQ.length, c.length));
        }
        return null;
    },
    remove (name, domain) {
        this.create(name, '', -1, domain);
    }
};
var $65e377f790d01bf6$var$cookie$1 = {
    name: 'cookie',
    // Deconstruct the options object and extract the lookupCookie property
    lookup ({ lookupCookie: lookupCookie }) {
        if (lookupCookie && typeof document !== 'undefined') return $65e377f790d01bf6$var$cookie.read(lookupCookie) || undefined;
        return undefined;
    },
    // Deconstruct the options object and extract the lookupCookie, cookieMinutes, cookieDomain, and cookieOptions properties
    cacheUserLanguage (lng, { lookupCookie: lookupCookie, cookieMinutes: cookieMinutes, cookieDomain: cookieDomain, cookieOptions: cookieOptions }) {
        if (lookupCookie && typeof document !== 'undefined') $65e377f790d01bf6$var$cookie.create(lookupCookie, lng, cookieMinutes, cookieDomain, cookieOptions);
    }
};
var $65e377f790d01bf6$var$querystring = {
    name: 'querystring',
    // Deconstruct the options object and extract the lookupQuerystring property
    lookup ({ lookupQuerystring: lookupQuerystring }) {
        let found;
        if (typeof window !== 'undefined') {
            let { search: search } = window.location;
            if (!window.location.search && window.location.hash?.indexOf('?') > -1) search = window.location.hash.substring(window.location.hash.indexOf('?'));
            const query = search.substring(1);
            const params = query.split('&');
            for(let i = 0; i < params.length; i++){
                const pos = params[i].indexOf('=');
                if (pos > 0) {
                    const key = params[i].substring(0, pos);
                    if (key === lookupQuerystring) found = $65e377f790d01bf6$var$decode(params[i].substring(pos + 1));
                }
            }
        }
        return found;
    }
};
var $65e377f790d01bf6$var$hash = {
    name: 'hash',
    // Deconstruct the options object and extract the lookupHash property and the lookupFromHashIndex property
    lookup ({ lookupHash: lookupHash, lookupFromHashIndex: lookupFromHashIndex }) {
        let found;
        if (typeof window !== 'undefined') {
            const { hash: hash } = window.location;
            if (hash && hash.length > 2) {
                const query = hash.substring(1);
                if (lookupHash) {
                    const params = query.split('&');
                    for(let i = 0; i < params.length; i++){
                        const pos = params[i].indexOf('=');
                        if (pos > 0) {
                            const key = params[i].substring(0, pos);
                            if (key === lookupHash) found = $65e377f790d01bf6$var$decode(params[i].substring(pos + 1));
                        }
                    }
                }
                if (found) return found;
                if (!found && lookupFromHashIndex > -1) {
                    const language = hash.split('?', 1)[0].match(/\/([a-zA-Z][a-zA-Z0-9-]*)?/g);
                    if (!Array.isArray(language)) return undefined;
                    const index = typeof lookupFromHashIndex === 'number' ? lookupFromHashIndex : 0;
                    return language[index]?.replace('/', '');
                }
            }
        }
        return found;
    }
};
let $65e377f790d01bf6$var$hasLocalStorageSupport = null;
const $65e377f790d01bf6$var$localStorageAvailable = ()=>{
    if ($65e377f790d01bf6$var$hasLocalStorageSupport !== null) return $65e377f790d01bf6$var$hasLocalStorageSupport;
    try {
        $65e377f790d01bf6$var$hasLocalStorageSupport = typeof window !== 'undefined' && window.localStorage !== null;
        if (!$65e377f790d01bf6$var$hasLocalStorageSupport) return false;
        const testKey = 'i18next.translate.boo';
        window.localStorage.setItem(testKey, 'foo');
        window.localStorage.removeItem(testKey);
    } catch (e) {
        $65e377f790d01bf6$var$hasLocalStorageSupport = false;
    }
    return $65e377f790d01bf6$var$hasLocalStorageSupport;
};
var $65e377f790d01bf6$var$localStorage = {
    name: 'localStorage',
    // Deconstruct the options object and extract the lookupLocalStorage property
    lookup ({ lookupLocalStorage: lookupLocalStorage }) {
        if (lookupLocalStorage && $65e377f790d01bf6$var$localStorageAvailable()) return window.localStorage.getItem(lookupLocalStorage) || undefined; // Undefined ensures type consistency with the previous version of this function
        return undefined;
    },
    // Deconstruct the options object and extract the lookupLocalStorage property
    cacheUserLanguage (lng, { lookupLocalStorage: lookupLocalStorage }) {
        if (lookupLocalStorage && $65e377f790d01bf6$var$localStorageAvailable()) window.localStorage.setItem(lookupLocalStorage, lng);
    }
};
let $65e377f790d01bf6$var$hasSessionStorageSupport = null;
const $65e377f790d01bf6$var$sessionStorageAvailable = ()=>{
    if ($65e377f790d01bf6$var$hasSessionStorageSupport !== null) return $65e377f790d01bf6$var$hasSessionStorageSupport;
    try {
        $65e377f790d01bf6$var$hasSessionStorageSupport = typeof window !== 'undefined' && window.sessionStorage !== null;
        if (!$65e377f790d01bf6$var$hasSessionStorageSupport) return false;
        const testKey = 'i18next.translate.boo';
        window.sessionStorage.setItem(testKey, 'foo');
        window.sessionStorage.removeItem(testKey);
    } catch (e) {
        $65e377f790d01bf6$var$hasSessionStorageSupport = false;
    }
    return $65e377f790d01bf6$var$hasSessionStorageSupport;
};
var $65e377f790d01bf6$var$sessionStorage = {
    name: 'sessionStorage',
    lookup ({ lookupSessionStorage: lookupSessionStorage }) {
        if (lookupSessionStorage && $65e377f790d01bf6$var$sessionStorageAvailable()) return window.sessionStorage.getItem(lookupSessionStorage) || undefined;
        return undefined;
    },
    cacheUserLanguage (lng, { lookupSessionStorage: lookupSessionStorage }) {
        if (lookupSessionStorage && $65e377f790d01bf6$var$sessionStorageAvailable()) window.sessionStorage.setItem(lookupSessionStorage, lng);
    }
};
var $65e377f790d01bf6$var$navigator$1 = {
    name: 'navigator',
    lookup (options) {
        const found = [];
        if (typeof navigator !== 'undefined') {
            const { languages: languages, userLanguage: userLanguage, language: language } = navigator;
            if (languages) // chrome only; not an array, so can't use .push.apply instead of iterating
            for(let i = 0; i < languages.length; i++)found.push(languages[i]);
            if (userLanguage) found.push(userLanguage);
            if (language) found.push(language);
        }
        return found.length > 0 ? found : undefined;
    }
};
var $65e377f790d01bf6$var$htmlTag = {
    name: 'htmlTag',
    // Deconstruct the options object and extract the htmlTag property
    lookup ({ htmlTag: htmlTag }) {
        let found;
        const internalHtmlTag = htmlTag || (typeof document !== 'undefined' ? document.documentElement : null);
        if (internalHtmlTag && typeof internalHtmlTag.getAttribute === 'function') found = internalHtmlTag.getAttribute('lang');
        return found;
    }
};
var $65e377f790d01bf6$var$path = {
    name: 'path',
    // Deconstruct the options object and extract the lookupFromPathIndex property
    lookup ({ lookupFromPathIndex: lookupFromPathIndex }) {
        if (typeof window === 'undefined') return undefined;
        const language = window.location.pathname.match(/\/([a-zA-Z][a-zA-Z0-9-]*)?/g);
        if (!Array.isArray(language)) return undefined;
        const index = typeof lookupFromPathIndex === 'number' ? lookupFromPathIndex : 0;
        return language[index]?.replace('/', '');
    }
};
var $65e377f790d01bf6$var$subdomain = {
    name: 'subdomain',
    lookup ({ lookupFromSubdomainIndex: lookupFromSubdomainIndex }) {
        const index = typeof lookupFromSubdomainIndex === 'number' ? lookupFromSubdomainIndex : 0;
        const hostname = typeof window !== 'undefined' && window.location?.hostname?.split('.').slice(index).join('.');
        // is the hostname no public domain get the or option of localhost
        // the language may carry script (Hans) and region (BR, 419) subtags, so labels like `staging` or
        // `myapp-git-branch-team` (preview deployments) are not taken for a language
        const language = hostname && hostname.match(/^(\w{2,5}(?:-(?:[a-z]{4}|[a-z]{2}|\d{3}))*)\.(([a-z0-9-]{1,63}\.[a-z]{2,6})|localhost)/i);
        // if there is no match (null) return undefined
        if (!language) return undefined;
        return language[1];
    }
};
// some environments, throws when accessing document.cookie
let $65e377f790d01bf6$var$canCookies = false;
try {
    // eslint-disable-next-line no-unused-expressions
    document.cookie;
    $65e377f790d01bf6$var$canCookies = true;
// eslint-disable-next-line no-empty
} catch (e) {}
const $65e377f790d01bf6$var$order = [
    'querystring',
    'cookie',
    'localStorage',
    'sessionStorage',
    'navigator',
    'htmlTag'
];
if (!$65e377f790d01bf6$var$canCookies) $65e377f790d01bf6$var$order.splice(1, 1);
const $65e377f790d01bf6$var$getDefaults = ()=>({
        order: $65e377f790d01bf6$var$order,
        lookupQuerystring: 'lng',
        lookupCookie: 'i18next',
        lookupLocalStorage: 'i18nextLng',
        lookupSessionStorage: 'i18nextLng',
        // cache user language
        caches: [
            'localStorage'
        ],
        excludeCacheFor: [
            'cimode'
        ],
        // cookieMinutes: 10,
        // cookieDomain: 'myDomain'
        convertDetectedLanguage: (l)=>l
    });
class $65e377f790d01bf6$export$2e2bcd8739ae039 {
    constructor(services, options = {}){
        this.type = 'languageDetector';
        this.detectors = {};
        this.init(services, options);
    }
    init(services = {
        languageUtils: {}
    }, options = {}, i18nOptions = {}) {
        this.services = services;
        this.options = $65e377f790d01bf6$var$defaults(options, this.options || {}, $65e377f790d01bf6$var$getDefaults());
        if (typeof this.options.convertDetectedLanguage === 'string' && this.options.convertDetectedLanguage.indexOf('15897') > -1) this.options.convertDetectedLanguage = (l)=>l.replace('-', '_');
        // backwards compatibility
        if (this.options.lookupFromUrlIndex) this.options.lookupFromPathIndex = this.options.lookupFromUrlIndex;
        this.i18nOptions = i18nOptions;
        this.addDetector($65e377f790d01bf6$var$cookie$1);
        this.addDetector($65e377f790d01bf6$var$querystring);
        this.addDetector($65e377f790d01bf6$var$localStorage);
        this.addDetector($65e377f790d01bf6$var$sessionStorage);
        this.addDetector($65e377f790d01bf6$var$navigator$1);
        this.addDetector($65e377f790d01bf6$var$htmlTag);
        this.addDetector($65e377f790d01bf6$var$path);
        this.addDetector($65e377f790d01bf6$var$subdomain);
        this.addDetector($65e377f790d01bf6$var$hash);
    }
    addDetector(detector) {
        this.detectors[detector.name] = detector;
        return this;
    }
    detect(detectionOrder = this.options.order) {
        let detected = [];
        detectionOrder.forEach((detectorName)=>{
            if (this.detectors[detectorName]) {
                let lookup = this.detectors[detectorName].lookup(this.options);
                if (lookup && typeof lookup === 'string') lookup = [
                    lookup
                ];
                if (lookup) detected = detected.concat(lookup);
            }
        });
        detected = detected.filter((d)=>$65e377f790d01bf6$var$isSafeLanguageCode(d)).map((d)=>this.options.convertDetectedLanguage(d));
        if (this.services && this.services.languageUtils && this.services.languageUtils.getBestMatchFromCodes) return detected; // new i18next v19.5.0
        return detected.length > 0 ? detected[0] : null; // a little backward compatibility
    }
    cacheUserLanguage(lng, caches = this.options.caches) {
        if (!caches) return;
        if (this.options.excludeCacheFor && this.options.excludeCacheFor.indexOf(lng) > -1) return;
        caches.forEach((cacheName)=>{
            if (this.detectors[cacheName]) this.detectors[cacheName].cacheUserLanguage(lng, this.options);
        });
    }
}
$65e377f790d01bf6$export$2e2bcd8739ae039.type = 'languageDetector';


var $0b2401de7c82ba25$exports = {};
$0b2401de7c82ba25$exports = JSON.parse('{"404notfound":"404 Not Found","add":"Add","add_bookmark":"Add Bookmark","admin_account_setup":"Administrator account and password","admin_account_setup_description":"Configure administrator credentials here. Login protection is enabled automatically once both username and password are set. Changes affecting authentication will require re-login.","already_first_book":"Already first book","already_last_book":"Already last book","audio":"Audio","auto_align":"Auto align view","auto_bookmark":"Auto Bookmark","auto_crop":"Edge trimming","auto_crop_num":"Cropping threshold: ","auto_flip_interval":"Interval:","auto_flip_pause_flip":"Pause Auto Flip","auto_flip_pause_scroll":"Pause Auto Scroll","auto_flip_seconds":"seconds","auto_flip_start_flip":"Start Auto Flip","auto_flip_start_scroll":"Start Auto Scroll","auto_hide_toolbar":"Auto Hide Toolbar","auto_https_cert":"Obtain a Let\'s Encrypt certificate; requires a valid domain, public access, and permission to bind port 443","BasePath":"Reverse-proxy base path","BasePath_Description":"Reverse-proxy base path, for example /some/path. Leave empty to serve from /. Restart the service after changing it.","base_path":"Reverse-proxy base path","base_path_description":"Reverse-proxy base path, for example /some/path. Leave empty to serve from /. Restart the service after changing it.","auto_play_next":"Auto play next","auto_rescan_disabled_hint":"Automatic rescan has been disabled","auto_rescan_enabled_hint":"Automatic rescan has been enabled. The system will periodically scan the library","auto_rescan_interval_minutes":"Automatic rescan interval in minutes; 0 disables it","auto_rescan_interval_minutes_desc":"In minutes. Set to 0 to disable automatic scanning","auto_rescan_started":"Automatic rescan started, interval: %d minutes","auto_rescan_stopped":"Automatic rescan stopped","auto_scroll_distance":"Scroll Distance:","auto_tls_disabled_custom_cert_set":"A custom certificate is configured. Auto TLS has been disabled.","auto_tls_disabled_invalid_domain":"Auto TLS requires a valid domain to function. Auto TLS has been disabled.","auto_tls_disabled_lan_access_off":"Auto TLS has been disabled because LAN access is turned off.","back_button":"Back Button","bookmark_added":"Bookmark added","bookmark_deleted":"Deleted","bookmark_deleted_successfully":"Bookmark deleted successfully","bookmark_exists":"Bookmark exists for this page","bookmark_updated_successfully":"Bookmark updated successfully","browser_not_support_audio":"Your browser does not support audio playback","browser_not_support_video":"Your browser does not support video playback","cache_dir":"local cache location","cache_dir_description":"Image cache directory. Created automatically; empty uses the system temp directory. Changes are rejected if creation fails.","cache_file_clean":"Remove current library image caches on exit; keep unrelated files","cache_file_dir":"Image cache directory, created automatically; empty uses the system temp directory","cache_file_enable":"Save web image cache files to speed up subsequent reading (consumes disk space)","cancel":"Cancel","cannot_listen":"Cannot start listening on the server","check_image_completed":"Image analysis completed.","check_image_error":"Resolution analysis error:","check_image_start":"Starting image analysis","check_port_error":"Error detecting port: %v","clear_cache_exit":"Clean up on exit","clear_cache_exit_description":"Remove current library image caches on exit, keeping unrelated files.","clear_temp_file_completed":"Temporary files cleaned up successfully:","client_count":"Client Count","comic_mode":"Comic(Left to Right)","comigo_example":"  comi book.zip\\n\\nSet the web service port (default is 1234):\\n  comi -p 2345 book.zip\\n\\nWithout opening a browser (Windows):\\n  comi -o=false book.zip\\n\\nMultiple parameters:\\n  comi -p 2345 --host example.com test.zip\\n","comigo_use":"comi","comigo_xyz_cli_install_cn_desc":"Recommended for Mainland China users:","comigo_xyz_cli_install_copied":"Copied","comigo_xyz_cli_install_copy":"Copy","comigo_xyz_cli_install_title":"One-Click CLI Installation:","comigo_xyz_description":"Help you read manga on all devices - Whether computer or phone, Windows, Linux,\u3000MacOS","comigo_xyz_docker_deploy_title":"Deploy with Docker:","comigo_xyz_download":"\u2B07\uFE0F Download","comigo_xyz_macos_damaged_tip_body":"If macOS says the app is damaged and should be moved to Trash, the downloaded file is usually not actually broken. Move the app to Applications, then run:","comigo_xyz_macos_damaged_tip_title":"macOS app damaged warning","comigo_xyz_feature_cross_platform":"\uD83C\uDF10 Cross-platform","comigo_xyz_feature_cross_platform_desc":"Supports Linux, Windows, Mac OS operating systems","comigo_xyz_feature_download":"\uD83D\uDCE5 Flexible Use","comigo_xyz_feature_download_desc":"Supports remote Comigo libraries, batch image-folder downloads, and EPUB conversion","comigo_xyz_feature_format":"\uD83D\uDCDA Multi-format Support","comigo_xyz_feature_format_desc":"Supports ZIP, RAR, CBZ, EPUB, PDF and other comic formats","comigo_xyz_feature_history":"\uD83D\uDCDC Reading History","comigo_xyz_feature_history_desc":"Automatic reading history tracking for easy continuation","comigo_xyz_feature_media":"\uD83C\uDFAC Media Playback","comigo_xyz_feature_media_desc":"Built-in audio and video player","comigo_xyz_feature_plugin":"\uD83D\uDD0C Plugin System","comigo_xyz_feature_plugin_desc":"Auto page-turn, clock and more plugins, with custom plugin support","comigo_xyz_feature_reading_modes":"\uD83D\uDD04 Multiple Reading Modes","comigo_xyz_feature_reading_modes_desc":"Supports Flip Reading and Scroll Reading to meet different reading habits","comigo_xyz_feature_responsive":"\uD83D\uDCF1 Responsive Design","comigo_xyz_feature_responsive_desc":"Adapts to desktop and mobile devices","comigo_xyz_feature_security":"\uD83D\uDD12 Secure and Reliable","comigo_xyz_feature_security_desc":"Supports HTTPS and user authentication, built-in Tailscale remote access","comigo_xyz_github_button":"Visit GitHub Project","comigo_xyz_no_install_title":"You do not even have to install it:","comigo_xyz_quick_start":"Quick Start","comigo_xyz_quick_start_step1":"Download and run Comigo","comigo_xyz_quick_start_step2":"Configure your library path in settings","comigo_xyz_quick_start_step3":"Start enjoying your reading experience!","comigo_xyz_subtitle":"Comic & Manga Reader for Anyware.","comigo_xyz_download_tray":"Tray {{arch}}","comigo_xyz_download_desktop":"Desktop {{arch}}","comigo_xyz_download_cli":"CLI {{arch}}","comigo_xyz_download_deb":"Debian/Ubuntu {{arch}}","comigo_xyz_try_offline_or_add_pwa":"\uD83D\uDCF4 Offline Mode/PWA App","completed_and_load_full":"You have reached the last page. Click the button below to load the full content.","completed_extract":"Decompression completed","compress_image":"Compress Image ","config":"Specify configuration file","config_manager":"Profile management","config_manager_description":"Clicking Save will upload the current configuration to the server and overwrite the existing configuration file.","config_storage_location_prompt":"Select the location to store the config file:","confirm":"Confirm","confirm_delete_bookmark":"Delete this reading record?","confirm_delete_store":"Confirm to delete the store? This will also delete all book data in this store","confirm_logout":"Are you sure you want to log out?","confirm_reset_settings":"Are you sure you want to reset local settings?","connected":"Connected","connection_status":"Connection Status","content_empty_please_enter_before_submit":"Content is empty. Please enter content before submitting.","context_menu_open_with_comigo":"Open with Comigo","continue_reading":"Continue","create_desktop_shortcut":"Create desktop shortcut","ctrl_c_hint":"Press CTRL-C to quit","current_dir_scope":"When run in the current directory (local scope)","current_password":"Current Password","err_current_password_incorrect":"Current password is incorrect","current_user_scope":"Effective for logged-in user (global scope)","debug":"Turn on Debug mode","debug_description":"Enable Debug to print more debugging information and check some settings related to unfinished hidden features.","debug_mode":"Debug mode","default_prompt_message":"Default Prompt Message","delete":"DELETE","delete_config_success":"Configuration file deleted successfully.","delete_record":"Delete","delete_store":"Delete","delete_store_success":"Store deleted successfully","disable":"Disable","disable_lan":"Disable LAN sharing","disable_lan_description":"Reading services are only provided on this machine and are not shared externally. ","double_page_mode":"Double Page Mode","double_page_width":"Double Page Width:","download":"Download","download_as_epub":"AS EPUB","download_as_zip":"AS ZIP","download_portable_web_file":"AS HTML","download_raw_archive":"AS File","drag_or_click_to_upload":"Drag and drop files here or click to select files","enable":"Enable","enable_database":"Enable a local database to store scanned book data","enable_database_description":"Enable local database to save scanned book data. ","enable_database_label":"Enable database","db_type":"Database type: sqlite or postgres","db_dsn":"PostgreSQL connection string","enable_file_upload":"Enable file upload","enable_funnel":"Enable Funnel","enable_plugin":"Enable plugin system","enable_plugin_description":"Enable the plugin system to allow inserting custom HTML, CSS, and JavaScript code into pages.","enable_tailscale":"Enable Tailscale","enable_tailscale_description":"Enable the Tailscale intranet penetration feature. The first time you enable it, verification is required in the Tailscale admin console.","enable_upload":"Enable upload functionality","enable_upload_description":"Enable upload functionality.","enabled_plugins":"Enabled Plugins","epub_cannot_resort":"Cannot rearrange pages in EPUB files:","err_add_book_empty_bookid":"add book error: empty BookID","err_add_bookstore_key_exists":"add Bookstore Error: The key already exists [%s]","err_add_bookstore_key_not_found":"add Bookstore Error: The key not found [%s]","err_add_config_failed":"Failed to add configuration","err_cannot_find_book_parentfolder":"cannot find book, parentFolder=%s","err_cannot_find_book_topofshelf":"error: cannot find book in TopOfShelfInfo","err_cannot_find_child_books":"cannot find child books info\uFF0CBookID\uFF1A%s","err_cannot_find_group":"cannot find group, id=%s","err_charset_not_found":"charset not found","err_config_locked":"Configuration is locked and cannot be modified","err_container_xml_empty":"container.xml content is empty","err_content_type_not_found":"contentType not found in cache","err_countpages_pdf_invalid":"CountPagesOfPDF: invalid PDF: %s %s","err_delete_config_failed":"Failed to delete configuration","err_delete_store_failed":"Failed to delete store","err_deletebook_cannot_find":"DeleteBook: cannot find book, id=%s","err_error_closing_network_listener":"Error closing network listener: %v","err_error_closing_tailscale_server":"Error closing Tailscale server: %v","err_error_stopping_tailscale_server":"Error stopping Tailscale server: %v","err_extract_path_not_found":"extractPath not found in context","err_failed_to_add_config_value":"Failed to add config value: %v","err_failed_to_create_tailscale_funnel_listener":"Failed to create Tailscale funnel listener on %s: %v","err_failed_to_create_tailscale_listener":"Failed to create Tailscale listener on %s: %v","err_failed_to_create_tailscale_local_client":"Failed to create Tailscale local client: %v","err_failed_to_find_executable_path":"error: failed to find executable path","err_failed_to_find_home_directory":"error: failed to find home directory","err_failed_to_get_config_dir":"Failed to get config directory: %v","err_failed_to_parse_bool":"Failed to parse \'%s\' as bool: %v","err_failed_to_parse_int":"Failed to parse \'%s\' as int: %v","err_failed_to_read_embedded_data":"Failed to read embedded data: %v","err_failed_to_read_embedded_image":"Failed to read embedded image: %v","err_failed_to_run_tailscale":"Failed to run Tailscale: %v","err_failed_to_set_config_value":"Failed to set config value: %v","err_field_cannot_set":"cannot set field \'%s\'","err_field_element_not_string":"field \'%s\' element type is not string","err_field_not_exists":"field \'%s\' does not exist","err_field_not_slice_type":"field \'%s\' is not a slice type","err_field_type_not_supported":"field \'%s\' type is not supported for setting: %s","err_file_does_not_exist":"File does not exist:%s","err_file_not_found_in_archive":"file not found in archive","err_file_not_rar_archive":"file is not a RAR archive","err_file_not_zip_archive":"file is not a ZIP archive","err_funnel_mode_ports_only":"funnel mode only supports ports 443, 8443, and 10000","err_book_id_required":"book_id is required","err_book_not_found":"book not found, ID:%s","err_delete_bookmark_failed":"Failed to delete bookmark","err_getbook_cannot_find":"GetBook: cannot find book, id=%s","err_getbookmark_cannot_find":"GetBookMark: cannot find book, id=%s","err_getbookshelf_error":"GetBookShelf Error: %v","err_getdata_from_epub_error":"getDataFromEpub Error. epubPath:%s  needFile:%s","err_getparentbook_cannot_find":"GetParentBook: cannot find book by childID=%s","err_imageresize_maxheight_error":"ImageResizeByMaxHeight Error maxHeight(%d) > sourceHeight(%d)","err_imageresize_maxwidth_error":"ImageResizeByMaxWidth Error maxWidth(%d) > sourceWidth(%d)","err_imaging_decode_error":"imaging.Decode() Error","err_imaging_encode_error":"imaging.Encode() Error","err_internal_server":"Internal server error","err_invalid_json_request":"Invalid JSON request","err_mark_type_invalid":"invalid mark_type: must be \'auto\' or \'user\'","err_mark_type_required":"mark_type is required","err_invalid_number":"Please enter a valid number","err_invalid_store_path":"Invalid store path: %s","err_jpeg_encode_error":"digestImage jpeg.Encode() Error","err_login_required":"Please log in first","err_must_be_nonempty_config_pointer":"Must be a non-empty *Config pointer","err_name_in_archive_empty":"nameInArchive is empty","err_needfile_empty":"needFile is empty","err_network_error":"Network error, please try again","err_no_valid_opf_path":"no valid OPF path found in container.xml","err_number_not_found":"number not found","err_password_mismatch":"The password entered twice does not match, please re-enter it","err_page_index_invalid_number":"invalid page_index: must be a number","err_page_index_out_of_range":"page_index out of range","err_page_index_required":"page_index is required","err_rescan_store_failed":"Failed to rescan store","err_restart_web_server_failed":"Failed to restart web server: %v","err_save_config_failed":"Failed to save configuration","err_scan_file_error":"scan file error","err_server_shutdown_failed":"Server shutdown failed","err_server_start_failed":"Server start failed","err_slice_not_supported":"This slice setting is not supported (only []string is supported)","err_store_bookmark_failed":"Failed to store bookmark","err_store_path_conflict":"Store path conflict","err_store_path_is_parent_of_existing":"New store path is a parent directory of existing store: %s is a parent directory of %s","err_store_path_is_subdir_of_existing":"New store path is a subdirectory of existing store: %s is a subdirectory of %s","err_store_url_already_exists_error":"store Url already exists: %s","err_storebookmark_cannot_find":"StoreBookMark: cannot find book, id=%s","err_storebookmark_unknown_type":"StoreBookMark: unknown bookmark type","err_tailscale_http_server_error":"Tailscale HTTP server error: %v","err_tailscale_netlistener_nil":"Tailscale netListener is nil; server will not start","err_unsupported_archive_format":"unsupported archive format or file not found in archive","err_update_config_failed":"Failed to update configuration","err_update_login_settings_failed":"Failed to update login settings","exceeds_maximum_depth":"Exceeds maximum depth, MaxDepth =","exclude_path":"Exclude path","exclude_path_description":"When scanning books, the names of files or folders that need to be excluded","file_uploaded_successfully":"File uploaded successfully.","first_media":"This is the first item","found_config_file":"Found the configuration file:","frp_setting_save_completed":"Successfully saved frpc settings.","frpc_ini_error":"frpc ini initialization error","funnel_login_check":"Funnel Login Check","funnel_login_check_description":"When enabling the Funnel tunnel, require Comigo login protection to be available first.","funnel_login_check_enabled_but_no_password":"Funnel Login Check is enabled, but Comigo login protection is not available yet. The Funnel tunnel cannot be activated.","funnel_not_set_hint":"To use Funnel permissions, you need to:","funnel_require_acl_1":"In ACL panel","funnel_require_acl_2":"edit ACL rules to enable the Funnel tunnel","funnel_require_acl_3":"(download the sample JSON file).","funnel_require_dns_1":"In DNS panel","funnel_require_dns_2":"enable MagicDNS and HTTPS.","funnel_require_password_1":"When enabling Funnel Login Check, you must set an Comigo account and password to use the Funnel tunnel.","funnel_setup_done":"Funnel setup completed","funnel_setup_not_done":"Funnel needs to be configured","funnel_status":"Funnel Status","funnel_tunnel_description":"Funnel Tunnel (public access) . If you don\u2019t want to publish publicly, it is recommended to set password protection. Funnel Tunnel can only use ports 443, 8443, and 10000.","funnel_tunnel_label":"Enable Funnel Tunnel (Public Access)","get_ip_error":"Error obtaining IP:","grid_line":"Grid Line","grid_point":"Grid Point","hint":"hint","hint_first_page":"You are on the first page and cannot turn forward.","hint_last_page":"You are on the last page and cannot turn backward.","hint_page_num_out_of_range":"Page number is out of range","home_directory":"HomeDirectory","host":"Host name","host_description":"Customize the host name displayed by the QR code. \\nThe default is the network card IP.","host_system":"Host System","how_many_books_update":"Path %v updated %v books","scroll_reading":"Scroll Reading","flip_reading":"Flip Reading","switch_scroll_reading":"Switch to Scroll Reading","switch_flip_reading":"Switch to Flip Reading","scroll_load_mode":"Scroll Loading:","scroll_load_mode_infinite":"Infinite Scroll","scroll_load_mode_lazy":"Lazy Loading","scroll_load_mode_paged":"Paged Loading","scroll_page_limit":"Page Limit:","init_database":"Initialize database:","ip_address":"IP Address","lang":"Interface language setting (auto, zh, en, ja), default is auto (auto-detect)","last_media":"This is the last item","limit_width":"Limit Width:","loading":"Loading...","local_host":"Custom domain name","local_reading":"Local reading:","log_add_array_config_handler":"AddArrayConfigHandler: %s","log_add_book_error":"AddBook_error bookID: %s %s","log_add_remote_store":"Adding remote store: %s (protocol: %s, host: %s)","log_api_health_check_failed":"API health check failed, cannot open browser: %v","log_api_healthy_ready":"Comigo API is healthy and ready!","log_args_index":"args[%d]: %s","log_auto_rescan_no_new_books_skip_reload_prompt":"Scheduled library scan found no new books; skipped the reload suggestion.","log_auto_tls_enabled_for_domain":"Auto TLS enabled for domain: %s","log_book_data_already_exists":"Book data already exists: %s  %s","log_book_data_directory_not_exist":"Book data directory does not exist yet: %s","log_book_file_not_exist_skip":"Book file does not exist, skipping load: %s","log_book_version_minor_mismatch":"Book %s minor version differs (cached: %s, current: %s), will migrate bookmarks and rescan","log_book_version_mismatch_skip":"Book %s data version is unsupported (cached: %s, minimum supported: %s), preserving reading history and rescanning","log_bookmark_migrated":"Book %s: successfully migrated %d bookmarks","log_bookmark_saved_for_migration":"Saved %d bookmarks for book %s, pending migration","log_books_saved_to_database_successfully":"SaveBooksToDatabase: Books saved to database successfully: %d","log_cache_hit_memory":"Cache hit (memory): %s","log_cannot_shorten_id":"Cannot shorten ID: %s","log_cfg_host_enabled_plugin_list":"cfg.Host: %v , cfg.EnabledPluginList: %v","log_cfg_save_to":"cfg Save To %s","log_checking_book_files_exist":"Checking book files exist...","log_checking_cfg_sharename":"Checking cfg ShareName","log_checking_store_exist":"Checking store exist...","log_child_book_id_missing_in_cover_url":"Child book ID is missing in cover URL","log_cleared_temp_files":"Cleared temp files: %s","log_config_changed_restart_tailscale":"Config changed, restart tailscale...","log_config_changed_restart_web":"Config changed, restarting web server...","log_config_changed_start_tailscale":"Config changed, starting tailscale...","log_config_changed_stop_tailscale":"Config changed, stopping tailscale...","log_configured_store_urls":"Configured store URLs: %v","log_content_type_not_found_in_cache":"ContentType not found in cache for key: %+v","log_copied_url_to_clipboard":"Copied URL to clipboard: %s","log_countpages_pdf_invalid_error":"CountPagesOfPDF: invalid PDF: %v Error: %v","log_created_new_book":"Created new book: %s","log_custom_tls_cert":"Custom TLS Cert CertFile: %s KeyFile: %s","log_database_initialized_successfully":"Database initialized successfully","log_sqlite_schema_rebuilt":"Incompatible SQLite schema; old database backed up to %s, creating a new database","log_delete_array_config_handler":"DeleteArrayConfigHandler: %s","log_delete_book_cache_error":"DeleteBookCache error: %s","log_delete_book_json_error":"DeleteBookJson error: %s","log_delete_cover_cache_error":"DeleteCoverCache error: %s","log_delete_store":"Deleting store: %s","log_deleted_books_count":"Deleted %d books","log_disable_mutex_plugin_auto_flip":"Disabling mutex plugin: auto_flip","log_disable_mutex_plugin_sketch_practice":"Disabling mutex plugin: sketch_practice","log_download_file":"Downloading file: %s","log_epub_metadata_remote_not_supported":"EPUB metadata extraction is not supported for remote streaming","log_error_accessing_book_data_directory":"Error accessing book_data directory: %s","log_error_adding_book":"Error adding book %s: %s","log_error_adding_book_to_store":"Error adding book %s to store: %s","log_error_adding_subfolder":"Error adding subfolder: %s","log_error_clearing_temp_files":"Error clearing temp files: %s","log_error_closing_zip_writer":"Error closing zip writer: %s","log_error_creating_new_book_group":"Error creating new book group: %s","log_error_creating_zip_entry":"Error creating zip entry: %s, error: %s","log_error_deleting_book":"Error deleting book %s: %s","log_error_deleting_book_json_file":"Error deleting book %s JSON file: %s","log_error_deleting_corrupted_file":"Error deleting corrupted file %s: %s","log_error_deleting_orphan_metadata":"Error deleting orphan metadata file %s: %s","log_error_deleting_version_mismatch_metadata":"Error deleting version mismatch metadata file %s: %s","log_error_failed_save_to_directory":"error: Failed save to %s directory","log_error_failed_to_delete_config":"error: Failed to delete config in %s directory","log_error_find_config_in":"error: Find config in %s %s","log_error_getting_absolute_path":"Error getting absolute path: %v","log_error_getting_book_group":"Error getting book group: %s","log_error_initializing_main_folder":"Error initializing main folder: %s","log_error_listing_books":"Error listing books: %s","log_error_listing_books_from_database":"Error listing books from database: %s","log_found_parent_book_group":"Found parent book group: child=%s group=%s","log_error_num_value":"Error num value: %s","log_error_opening_file":"Error opening file: %s, error: %s","log_error_reading_book_data_directory":"Error reading book_data directory: %s","log_error_reading_file":"Error reading file %s: %s","log_error_saving_book":"Error saving book %s: %s","log_error_saving_book_to_json":"Error saving book %s to JSON: %s","log_error_writing_file_to_zip":"Error writing file to zip: %s, error: %s","log_executable_name":"Executable Name: %s","log_failed_savebookstodatabase":"Failed SaveBooksToDatabase: %v","log_failed_to_access_path_in_archive":"Failed to access path %s in archive: %v","log_failed_to_add_store_url_from_args":"Failed to add store url from args: %s","log_failed_to_add_working_directory_to_store_urls":"Failed to add working directory to store urls: %s","log_failed_to_clear_folder_context_menu":"Failed to clear Windows folder context menu: %v","log_failed_to_copy_file_content":"Failed to copy file content: %v","log_failed_to_copy_url":"Failed to copy URL to clipboard: %v","log_failed_to_create_config_dir":"Failed to create config dir: %s","log_failed_to_create_desktop_shortcut":"Failed to create desktop shortcut: %v","log_failed_to_create_directory":"Failed to create directory: %v","log_failed_to_create_epub_generator":"Failed to create EPUB generator: %s","log_failed_to_create_extract_path":"Failed to create extract path: %v","log_failed_to_create_file":"Failed to create file: %v","log_failed_to_create_filesystem":"Failed to create filesystem: %v","log_failed_to_create_parent_directory":"Failed to create parent directory: %v","log_failed_to_create_tables":"Failed to create tables: %v","log_failed_to_create_temp_config_dir":"Failed to create temp config dir: %s","log_failed_to_decode_image_config_epub":"Failed to decode image config: %v, using default dimensions","log_failed_to_delete_bookmark":"Failed to delete bookmark: %v","log_failed_to_extract_file":"Failed to extract file: %v","log_failed_to_extract_rar_file":"Failed to extract RAR file: %v","log_failed_to_extract_zip_file":"Failed to extract zip file: %v","log_failed_to_generate_epub":"Failed to generate EPUB: %s","log_failed_to_get_absolute_path_scan":"Failed to get absolute path: %s","log_failed_to_get_child_book":"Failed to get child book: %s","log_failed_to_get_config_dir":"Failed to get config dir: %v","log_failed_to_get_container_xml":"Failed to get container.xml: %s","log_failed_to_get_file_info":"Failed to get file info: %s, error: %v","log_failed_to_get_file_info_in_archive":"Failed to get file info in archive: %v","log_failed_to_get_file_info_scan":"Failed to get file info: %s, error: %v","log_failed_to_get_free_port":"Failed to get a free port: %v","log_failed_to_get_homedirectory":"Failed to get HomeDirectory: %s","log_failed_to_get_image_epub":"Failed to get image %s: %v","log_failed_to_get_image_list_from_epub":"Failed to get image list from EPUB: %s, error: %v","log_failed_to_get_metadata_from_epub":"Failed to get metadata from EPUB: %s, error: %v","log_failed_to_get_opf_file_path":"Failed to get OPF file path: %s","log_failed_to_get_program_directory":"Failed to get ProgramDirectory: %v","log_failed_to_get_relative_path":"Failed to get relative path: %s","log_failed_to_get_working_directory":"Failed to get WorkingDirectory: %s","log_failed_to_identify_archive_format":"Failed to identify archive format: %v","log_failed_to_identify_file_format":"Failed to identify file format: %v","log_failed_to_open_database":"Failed to open database: %v","log_failed_to_open_directory":"Failed to open directory: %v","log_failed_to_open_file":"Failed to open file: %s, error: %v","log_failed_to_open_file_get_single":"Failed to open file %s: %v","log_failed_to_open_file_in_archive":"Failed to open file in archive: %v","log_failed_to_open_file_unarchive":"Failed to open file: %v","log_failed_to_parse_container_xml":"Failed to parse container.xml: %s","log_failed_to_parse_cover_url":"Failed to parse cover URL: %s","log_failed_to_parse_json":"Failed to parse JSON data","log_failed_to_parse_opf_file":"Failed to parse OPF file: %s","log_failed_to_ping_database":"Failed to ping database: %v","log_failed_to_read_directory":"Failed to read directory: %s, error: %v","log_failed_to_read_embedded_image":"Failed to read embedded image: %s","log_failed_to_read_file_content":"Failed to read file content: %v","log_failed_to_read_file_from_cache":"Failed to read file from cache: %v","log_failed_to_read_icon_file":"Failed to read icon file: %v, using default icon","log_failed_to_read_image_epub":"Failed to read image %s: %v","log_failed_to_read_opf_file":"Failed to read OPF file: %s","log_failed_to_register_archive_handler":"Failed to register archive handler: %v","log_failed_to_register_folder_context_menu":"Failed to register Windows folder context menu: %v","log_failed_to_register_windows_context_menu":"Failed to register Windows context menu: %v","log_failed_to_save_results_to_database":"Failed to save results to database: %v","log_failed_to_scan_store_path":"Failed to scan store path: %v","log_failed_to_set_field":"Failed to set field %s: %v","log_failed_to_set_language":"Failed to set language: %v","log_failed_to_store_bookmark":"Failed to store bookmark: %s","log_failed_to_toggle_tailscale":"Failed to toggle Tailscale: %v","log_failed_to_unmarshal_json":"Failed to unmarshal JSON: %v","log_failed_to_unregister_archive_handler":"Failed to unregister archive handler: %v","log_failed_to_unregister_windows_context_menu":"Failed to unregister Windows context menu: %v","log_failed_to_update_local_config":"Failed to update local config: %v","log_failed_to_write_file_to_cache":"Failed to write file to cache: %v","log_file_close_error":"file.Close() Error: %s","log_file_not_found_skipping":"File not found, skipping: %s","log_file_upload_success":"File uploaded successfully: %s","log_flip_mode_book_id":"Flip Reading Book ID: %s","log_ftp_connecting":"Connecting to FTP server %s (TLS: %v, timeout: %v)","log_ftp_filesystem_connected":"FTP filesystem connected: %s, base path: %s","log_get_book_error":"GetBook: %v","log_get_bookmarks_for_book_error":"Get bookmarks for book %s error: %s","log_get_bookshelf_error":"GetBookShelf Error: %v","log_get_child_books_count":"bookID %v, Get %v child books","log_get_child_books_for_bookid":"Get child books for bookID %s","log_get_config_dir_error":"GetConfigDir error: %s","log_get_file_error":"Get file error: %s","log_get_file_info_failed":"Failed to get file info: %v","log_get_generated_image_params":"GetGeneratedImage: height=%s, width=%s, text=%s, font_size=%s","log_get_media_files_for_book_error":"Get media files for book %s error: %s","log_getbook_error_common":"GetBook error: %s","log_getbook_error_scroll":"GetBook: %v","log_getimagefrompdf_imgdata_nil":"GetImageFromPDF: imgData is nil","log_getimagefrompdf_time":"GetImageFromPDF: %v","log_getpicturedata_error":"GetPictureData error: %s","log_html_tokenizer_error":"HTML tokenizer error: %v","log_invalid_port_number":"Invalid port number. Using default port: %d","log_language_changed_to_chinese":"Language changed to Chinese","log_language_changed_to_english":"Language changed to English","log_language_changed_to_japanese":"Language changed to Japanese","log_load_custom_plugin_failed":"Failed to load custom plugin: %v","log_loadbooks_error":"LoadBooks_error %s","log_loaded_books_so_far":"Loaded %d books so far from %s","log_loading_books_from":"Loading books from: %s","log_local_book_existence_check_failed":"Local book existence check failed: %s, error: %v","log_login_failed":"Login failed for username: %s","log_no_changes_skipped_rescan":"No changes in cfg, skipped rescan dir","log_non_utf8_zip_error":"NonUTF-8 ZIP: %s, Error: %s","log_open_database_error":"OpenDatabase Error: %s","log_opening_browser":"Opening browser: %s","log_opening_comigo_project_page":"Opening Comigo project page: https://github.com/yumenaka/comigo","log_path_error":"path error","log_plugin_custom_loaded_count":"Successfully loaded %d custom plugins","log_plugin_dir_not_exist":"Plugin directory does not exist: %s","log_plugin_dir_not_exist_skip_load":"Plugin directory does not exist: %s, skipping custom plugin load","log_plugin_disabled":"Plugin disabled: %s","log_plugin_enabled":"Plugin enabled: %s","log_plugin_loaded_for_book":"For book %s, loaded %d %s plugin(s)","log_plugin_loaded_item":"  - [%s] %s (%s)","log_plugin_read_book_file_failed":"Failed to read book plugin file %s: %v","log_plugin_read_file_failed":"Failed to read plugin file %s: %v","log_plugin_scope_load_error":"Error loading plugin for scope %s: %v","log_plugin_system_disabled_skip_scan":"Plugin system disabled, skipping custom plugin scan","log_processing_file":"Processing file: %s (path: %s)","log_program_directory":"ProgramDirectory: %s","log_rar_file_extracted":"RAR file extracted: %s to %s","log_received_json_data":"Received config JSON update request","log_received_rescan_message":"Received rescan message: %s","log_remote_book_existence_check_failed":"Failed to check remote book existence: %s, error: %v","log_remote_book_existence_check_failed_detail":"Remote book existence check failed - BookID: %s, RemoteURL: %s, BookPath: %s, error: %v","log_remote_file_download_to_cache":"Downloading remote file to cache: %s -> %s","log_remote_file_open_failed":"Failed to open remote file: %s, error: %v","log_remote_file_stat_failed":"Failed to get remote file info: %s, error: %v","log_remote_comigo_waiting":"Waiting for remote Comigo response: %s %s (%s), elapsed %v / timeout %v","log_remote_pdf_download_on_demand":"Downloading remote PDF on demand: %s","log_remote_store_check_book_existence_failed":"Failed to connect to remote store to check book existence: %s, error: %v","log_remote_store_connect_failed":"Failed to connect to remote store: %s, error: %v","log_requesting_quit_from_systray":"Requesting quit from system tray","log_rescan_store":"Rescanning store: %s","log_rescan_store_completed_new_books":"Store scan completed, %d new books added, %d books removed","log_s3_connecting":"Connecting to S3 service %s (bucket: %s, prefix: %s)","log_s3_filesystem_connected":"S3 filesystem connected: %s, base path: %s","log_save_cover_to_local_error":"SaveCoverToLocal error: %s","log_save_file_to_cache_error":"SaveFileToCache error: %s","log_savebooks_error":"SaveBooks_error %s","log_saved_bookmarks_for_book":"Saved %d bookmarks for book %s","log_saved_media_files_for_book":"Saved %d media files for book %s","log_saving_books_meta_data_to":"Saving books metadata to %s","log_scan_remote_store_start":"Starting to scan remote store: %s","log_scan_remote_comigo_progress":"Remote Comigo scan progress: %s, fetched %d books, pending save %d books, stage: %s, elapsed %v","log_scan_start_hint_remote":"Scan: %s (remote path: %s)","log_scan_subdirectory_error":"Error scanning subdirectory: %v","log_scan_failure_cache_load_failed":"Failed to load scan failure cache: %v","log_scan_failure_cache_recorded":"Recorded failed archive scan: %s, error: %v","log_scan_failure_cache_retry":"Archive scan failure cache expired, retrying: %s","log_scan_failure_cache_save_failed":"Failed to save scan failure cache: %v","log_scan_failure_cache_skip":"Skipping previously failed archive file: %s, last error: %s","log_scheduler_create_scheduler_failed":"Failed to create scheduler: %v","log_scheduler_create_task_failed":"Failed to create scheduled task: %v","log_scheduler_stop_old_task_failed":"Failed to stop old scheduled task: %v","log_scheduler_stop_task_failed":"Failed to stop scheduled task: %v","log_scheduler_task_execution_completed":"Scheduled scan task execution completed","log_scheduler_task_execution_failed":"Scheduled scan task execution failed: %v","log_scheduler_task_started":"Scheduled scan task started, interval: %d minutes","log_scheduler_task_still_running_skip":"Previous scan task is still running, skipping this scan","log_scheduler_task_stopped":"Scheduled scan task stopped","log_server_action":"Server action: %v","log_server_action_string":"Server action: %s","log_server_not_ready_within_timeout":"Server not ready within %v, continue anyway","log_server_shutdown_successfully":"Server Shutdown Successfully, Starting Server...on port %d ...","log_sftp_filesystem_connected":"SFTP filesystem connected: %s, base path: %s","log_skip_scan_path":"Skip Scan: %s","log_skip_to_scan_directory":"Skip directory: %s, %v","log_skip_to_scan_root_directory":"Skip scanning root directory: %s, %v","log_skip_unsupported_file_type":"Skipping unsupported file type: %s","log_skipping_directory":"Skipping directory %s","log_skipping_non_json_file":"Skipping non-JSON file %s","log_smb_connecting":"Connecting to SMB server %s (timeout: %ds, user: %s, share: %s)","log_smb_filesystem_connected":"SMB filesystem connected: %s, base path: %s","log_smb_mount_share":"Mounting SMB share: %s","log_starting_server_on_port":"Starting Server...on port %d ...","log_starting_tailscale_http_server":"Starting Tailscale HTTP server on %s:%d","log_store_url_already_exists":"Store Url already exists: %s","log_string_already_exists":"AddStringArrayConfig: string \'%s\' already exists","log_successfully_loaded_books":"Successfully loaded %d books from %s","log_successfully_saved_books_metadata":"Successfully saved %d books metadata to %s","log_syncpage_message_to_flipmode":"SyncPage message to Flip Reading: %v %v","log_syncpage_message_to_scrollmode":"SyncPage message to ScrollMode: %v %v","log_tailscale_config_changed_restart":"Tailscale config changed, will restart Tailscale server","log_tailscale_disabled_skip_qrcode":"Tailscale is disabled, skipping ShowQRCodeTailscale function.","log_tailscale_not_yet_fqdn":"Tailscale FQDN not yet available","log_tailscale_server_initialized":"Tailscale server initialized successfully on %s:%d","log_tailscale_server_stopped_successfully":"Tailscale server stopped successfully.","log_tailscale_status_check_exceeded":"Tailscale status check exceeded, stopping further checks.","log_tailscale_status_not_available":"Tailscale status not available yet: %v","log_time_elapsed":"Time elapsed: %v","log_timeout_create_filesystem":"Operation timeout: creating filesystem took more than 30 seconds","log_timeout_extract_file":"Operation timeout: extracting file took more than 30 seconds","log_timeout_identify_archive_format":"Operation timeout: identifying archive format took more than 30 seconds","log_timeout_open_file_in_archive":"Operation timeout: opening file in archive took more than 30 seconds","log_timeout_read_file_content":"Operation timeout: reading file content took more than 30 seconds","log_to_file":"Enable logging to a file","log_to_file_description":"Whether to save the program log to a local file. \\nNot saved by default.","log_toml_marshal_error":"toml.Marshal Error","log_try_delete_cfg_in":"Try delete cfg in %s","log_unknown_config_key":"Unknown config key: %s","log_update_config":"Update config: %s","log_update_user_info_current_password":"Update user info: CurrentPassword=%s","log_update_user_info_password":"Update user info: Password=%s","log_update_user_info_reenter_password":"Update user info: ReEnterPassword=%s","log_update_user_info_username":"Update user info: Username=%s","log_updated_bookmarks_for_book_id":"Updated bookmarks for book ID %s: %s","log_updated_existing_book":"Updated existing book: %s %s","log_upload_file_count":"Upload file count: %d","log_upload_invalid_store_path":"Invalid store path: %s","log_upload_no_store_selected":"No upload target store selected","log_upload_store_path_not_exist":"Store path does not exist: %s","log_username_or_password_empty":"Username or password is empty. Using default Jwt Signing key.","log_using_cached_file":"Using cached file: %s","log_using_port":"Using port: %d","log_waiting_for_api_health":"Waiting for API health endpoint...","log_warning_corrupted_json_file":"Warning: corrupted JSON file %s, skipping: %s","log_warning_failed_to_get_executable_path":"Warning: failed to get Executable path: %v","log_warning_failed_to_get_homedir":"Warning: failed to get HomeDir: %v","log_webdav_download_range":"Download range: %s [%d-%d]","log_webdav_filesystem_connected":"WebDAV filesystem connected: %s, base path: %s","log_websocket_server_received":"websocket server received: %v","log_working_directory":"Working directory: %s","log_zip_file_extracted":"ZIP file extracted: %s to %s","logging_in":"Logging in...","login":"Login","login_error_teapot":"The server does not require authentication.","login_homepage":"Go to homepage","close":"Close","qrcode":"QR code","login_failed":"Login failed, please check your username and password","login_forgot_password_hint":"Forgot your password? Please contact the system administrator","login_subtitle":"Please enter your username and password","login_title":"Comigo on %s","logout":"Logout","long_description":"comigo, a simple comic book reader.","loop_playlist":"Loop playlist","manga_mode":"Manga(Right to Left)","manual_bookmark":"User Bookmark","margin_bottom_on_scroll_mode":"Margin Bottom:","max_depth":"Maximum search depth","max_scan_depth":"Maximum scan depth","max_scan_depth_description":"Maximum scan depth relative to the library root; -1 means unlimited.","min_image_num":"Minimum number of pictures","min_image_num_description":"A compressed package or folder must contain at least a few pictures to be considered a book.","min_media_num":"Minimum media count for a directory or archive to be recognized as a book","mosaic":"Mosaic","msg_login_settings_updated":"Login settings updated successfully.","next":"Next","next_book":"Next book","no_available_stores":"No available stores, please add store paths in settings first","no_books_library_path_notice":"No readable books were found. Please configure a library path. The page will reload automatically after scanning finishes.","no_config_file_to_delete_in_path":"There is no configuration file to delete in the selected path.","no_pages_in_pdf":"No pages in PDF.","no_pattern":"Solid Color","no_reading_history":"No reading history","no_tui":"Do not start TUI mode; run the normal service mode directly","temp_reader_mode":"Skip config reads/writes; automatic for existing file arguments without --config; book indexes may still be saved","not_a_valid_zip_file":"Not a valid ZIP file:","not_connected":"Not Connected","not_support_fullscreen":"This browser does not support fullscreen mode.","ok":"OK","open_browser":"Open the browser simultaneously (Windows=true)","open_browser_description":"After the scan is completed, whether to open the browser at the same time. \\nThe default is true for windows and false for other platforms.","open_browser_error":"Failed to open the browser.","open_browser_label":"Open browser","open_in_new_tab":"Open in New Tab","other_information":"Other information","other_settings":"Other Settings","page":"page","password":"Password","password_login_always_enabled":"Username and password login","password_login_always_enabled_description":"Page and API login protection is enabled automatically once both username and password are set.","passwords_not_match":"The two passwords entered do not match.","path_not_exist":"Path does not exist","pause":"Pause","play":"Play","play_failed":"Playback failed","player_autoplay_help":"Auto play next and loop require media playback permission in your browser. On mobile devices, it may also fail due to battery saver/background restrictions.","playlist":"Playlist","please_delete_other_config_first":"Please delete configuration files from other locations first.","plugin_enable":"Enable Plugin","plugin_name_auto_flip":"Auto Flip Plugin","plugin_name_auto_scroll":"Auto Scroll Plugin","plugin_name_clock":"Clock Plugin","plugin_name_comigo_xyz":"Comigo.xyz Plugin","plugin_name_sample":"Sample Plugin","plugin_name_sketch_practice":"Sketch Practice Plugin","plugins_config":"Plugin System","port":"Service port","port_busy":" %v port is occupied, trying a random port","port_change_hint":"Port has been changed. Redirecting to the new port shortly.","port_description":"Web service port.","port443_busy_disable_auto_tls":"Port 443 is busy, disabling Auto TLS.","portable_binary_scope":"Effective for this binary only (portable mode)","portrait_width_percent":"Portrait width (percent)","previous":"Previous","previous_book":"Previous book","qrcode_lan_sharing_disabled_hint":"Enable LAN sharing, otherwise scanned QR links cannot be opened.","program_directory":"The directory where the program is located","prompt_set_password":"Please set password","prompt_set_username":"Please set username","re_enter_password_label":"Re-enter password","read":"Read","read_link":"Read Link","read_only_mode":"Read-Only Mode","read_only_mode_description":"You are currently in read-only mode.You cannot change settings or upload files via the web interface.","reader_archive_failed":"Failed to open file","reader_archive_ready":"Archive ready","reader_choose_another_file":"Reselect","reader_first_file_only":"Multiple files selected; opening the first file only.","reader_image_files_title":"{{count}} image files","reader_images_ready":"Images ready","reader_install_pwa_app":"Add as PWA App","reader_loading_wasm":"Loading local archive core...","reader_no_images_found":"No readable images found in this archive","reader_pdf_ready":"PDF ready","reader_pwa_already_installed":"This page is already running as a PWA app","reader_pwa_install_completed":"PWA app added","reader_pwa_install_ready":"Ready to add as a PWA app","reader_pwa_install_unavailable":"The browser has not provided the add prompt yet. Use the browser menu to add this app or add it to the home screen, or refresh and try again.","reader_reading_archive":"Reading archive...","reader_select_archive":"Select Local File","reader_select_archive_hint":"Select multiple images; when selecting multiple ZIP/CBZ/RAR/CBR/EPUB/PDF files, only the first file is opened. Files stay in your browser and are never uploaded","reader_settings":"Settings","user_manual":"User Manual","electron_open_external":"Open Browser","open_external_browser":"Open in external browser","electron_open_settings":"App Settings","reader_title":"Local Reader","reading_history":"History","reading_progress_page":"Progress(num)","reading_progress_percent":"Progress(%)","reading_url_maybe":"The reading link may be: ","register_context_menu":"Register context menu: Open with Comigo","register_file_association":"Register archive file association (as a candidate)","register_folder_context_menu":"Register folder context menu: Open with Comigo","remote_access":"Remote Access","rescan_all_stores":"Rescan","rescan_store":"Scan","rescan_store_in_progress":"Scanning store, please wait...","rescan_store_added":"{0} books added","rescan_store_added_removed":"{0} books added, {1} books removed","rescan_store_no_change":"No book count changes","rescan_store_removed":"{0} books removed","rescan_store_success":"Store scan completed, {0} new books added, {1} books removed","reset_local_settings":"Reset Settings","save":"SAVE","save_config_success":"Configuration file saved successfully!","save_success_hint":"Settings saved.","saving":"Saving...","scan_error":"Scan error, directory:","scan_pdf":"Scan PDF:","scan_start_hint":"Scan:","scroll_wheel_flip":"Scroll Wheel Flip","search_books_placeholder":"Enter text to search","search_button":"Search","search_no_result":"No matching books found","search_result_title":"Search Results (x%v)","search_result_title_with_keyword":"Search: %s (x%v)","select_store_to_operate":"Please select a store to operate","select_store_folder":"Select library folder","select_upload_target_store":"Select Upload Target Store","selected_file":"Selected File","same_level_book_selector":"Same-level book switcher","self_upgrade_flag":"Check for updates and upgrade via comigo.xyz (GitHub releases)","service_status":"Service Status","service_version":"Service Version","settings_custom_theme":"Theme Settings","settings_custom_theme_background_color":"Background Color","settings_custom_theme_component_color":"Component Color","settings_custom_theme_desc":"Theme color settings are stored only in this browser. You can choose a built-in theme or a custom theme.","settings_custom_theme_not_active":"Current theme is not custom, using built-in color settings.","settings_custom_theme_pattern":"Background Pattern","settings_custom_theme_selector":"Theme Selector","settings_custom_theme_text_color":"Text Color","settings_extra":"Experimental Features","settings_log_sse_closed":"closed","settings_log_sse_connected":"log server connected","settings_log_sse_retrying":"retrying...","settings_log_title":"Live Server Logs","settings_network":"Network Settings","settings_page":"Settings Page","settings_stores":"Library Settings","short_description":"A simple comic book reader.","show_file_icon":"Show Icon","show_filename":"Show Filename","show_page_num":"Show Page Number","shutdown_hint":"Shutting down. Press Ctrl+C again to force.","simplify_filename":"Simplify Filename","single_page_mode":"Single Page Mode","single_page_width":"Single Page Width:","sketch_practice_countdown":"Countdown","sketch_practice_pause":"Pause Sketch Practice","sketch_practice_start":"Start Sketch Practice","skip_and_load_full":"Read pages not loaded (first %d pages), click the button below to load all","skip_path":"Skip the path:","sort_by_filename":"Sort by Filename (A-Z)","sort_by_filename_reverse":"Sort by Filename (Z-A)","sort_by_filesize":"Sort by Filesize (Large to Small)","sort_by_filesize_reverse":"Sort by Filesize (Small to Large)","sort_by_last_read":"Sort by Last Read","sort_by_modify_time":"Sort by Modify Time (Newest to Oldest)","sort_by_modify_time_reverse":"Sort by Modify Time (Oldest to Newest)","start_clear_file":"- Interrupted operation, cleaning the temporary folder -","store_not_exists":"Store path does not exist","store_urls":"Library folder","store_urls_description":"Library folder; supports absolute and relative paths. Relative paths are based on the current working directory.<br>Supported remote library formats:<br>Comigo service: similar to https://comigo.xyz/. Syntax: http://host[:port][/base] or https://user:pass@host/base<br>SFTP: sftp://user:pass@192.168.1.1:22/some/path<br>SMB: smb://guest@192.168.1.1:445/some/path<br>WebDAV: webdav://host/path, dav://host/path, or davs://host/path","store_validation_failed":"Invalid store path","submit":"submit","supported_scan_file_formats":"Supported file formats for scanning","supported_scan_file_formats_description":"When scanning a file, it is used to decide whether to skip or count it as a file suffix for book processing.","support_media_type":"Supported image files","support_media_type_description":"Image file suffix used to count the number of images when scanning compressed packages","swipe_turn":"Swipe Turn","switch":"Switch","sync_page":"Remote Reading Sync","systray_check_upgrade":"Check for updates and restart","systray_check_upgrade_tooltip":"Check comigo.xyz for updates; download and restart if a newer version is available","systray_config_directory":"Config Directory","systray_config_directory_tooltip":"Open config directory","systray_copy_url":"Copy Reading URL","systray_copy_url_tooltip":"Copy reading URL to clipboard","wails_systray_show":"Open Comigo","wails_systray_show_tooltip":"Open the Comigo window","wails_delete_file":"Delete source file","wails_delete_file_confirm_button":"Move to system trash","wails_delete_file_confirm_message":"Move this book\'s source file to the system trash?","wails_delete_file_confirm_title":"Delete source file","wails_delete_file_failed":"Delete source file failed","wails_delete_file_not_allowed":"This book does not support deleting the source file","wails_delete_file_success":"Moved to system trash","wails_delete_file_unsupported":"Moving to trash is not supported on this system","systray_disable_tailscale":"Disable Tailscale","systray_enable_tailscale":"Enable Tailscale","systray_extra":"Extra","systray_extra_tooltip":"More integration options","systray_language":"Language","systray_language_en":"English","systray_language_en_tooltip":"Switch to English","systray_language_ja":"\u65E5\u672C\u8A9E","systray_language_ja_tooltip":"\u65E5\u672C\u8A9E\u306B\u5207\u308A\u66FF\u3048","systray_language_tooltip":"Switch interface language","systray_language_zh":"\u4E2D\u6587","systray_language_zh_tooltip":"Switch to Chinese","systray_open_browser":"Open Browser","systray_open_browser_tooltip":"Open Comigo in browser","systray_open_directory":"Open Directory","systray_open_directory_tooltip":"Open related directories","systray_project":"Comigo Project Page","systray_project_tooltip":"Open Comigo GitHub repository","systray_quit":"Quit","systray_quit_tooltip":"Quit Comigo","systray_toggle_tailscale_tooltip":"Toggle Tailscale status","systray_tooltip":"Comigo Comic Reader","tailscale_auth_key":"Tailscale Auto Auth Key","tailscale_auth_key_description":"Tailscale automatic authentication key (TS_AUTHKEY), used for authentication in environments without a browser.","tailscale_auth_url_is":"To start Tailscale service, restart with TS_AUTHKEY set, or go to: ","remote_tailcat":"Remote access (Tailcat)","remote_tailscale":"Remote access (Tailscale)","device_name_description":"Shared by Tailcat and Tailscale. Leave blank to use the system hostname. Renaming reconnects active networks.","device_name":"Device name","tailcat_generate":"Generate key","tailcat_admin":"Tailcat administrator","tailcat_leader":"Primary","tailcat_backup":"Standby","tailcat_searching":"Looking for an administrator","tailcat_blocked":"This device is blocked","tailcat_kick":"Kick","tailcat_unblock":"Unblock","tailcat_remove":"Kick this device and block its current identity?","tailcat_hint":"Use the same random key on trusted devices. Enable at least one administrator. Administrators take over in join order. Relay regions may differ.","tailcat_ready":"Ready","tailcat_port_error":"Invalid port or port in use. Choose another port.","tailcat_lan":"LAN sharing","tailcat_lan_confirm":"Other LAN devices will be able to access this reader. Check that the remote server requires login.","tailcat_port":"Local port","tailcat_retry":"Reconnect","tailcat_store_in_use":"Remove the library using this port first.","tailcat_direct":"Direct","enable_tailcat":"Enable Tailcat","tailcat_key":"Shared key (at least 16 characters)","tailcat_show":"Show key","tailcat_hide":"Hide key","tailcat_copy_key":"Copy key","tailcat_key_denied":"Unable to read the key. Use the host device or sign in.","tailcat_region":"Relay region","tailcat_save":"Save Tailcat settings","tailcat_starting":"Starting Tailcat","tailcat_waiting":"Waiting for connection","tailcat_failed":"Startup failed. Check your network and re-enable Tailcat.","tailcat_invalid":"Enter a key of at least 16 characters and select a relay region.","tailscale_port":"Tailscale Listening Port","tailscale_port_description":"Tailscale listening port. Default is 443, TLS is enabled automatically.","tailscale_reading_url":"Tailscale reading link: ","tailscale_settings_submitted_check_status":"Tailscale settings submitted. Please check Tailscale status.","tailscale_status":"Tailscale Status","temp_folder_error":"Failed to set temporary folder.","temp_folder_path":"The temporary folder is:","theme_option_cmyk":"CMYK","theme_option_coffee":"Coffee","theme_option_cupcake":"Cupcake","theme_option_custom":"Custom","theme_option_cyberpunk":"Cyberpunk","theme_option_dark":"Dark","theme_option_dracula":"Dracula","theme_option_halloween":"Halloween","theme_option_light":"Light","theme_option_red_white_game":"Red-White Game","theme_option_nord":"Nord","theme_option_random":"Random theme","theme_option_retro":"Retro","theme_option_valentine":"Valentine","theme_option_winter":"Winter","timeout":"Login Cookie/JWT lifetime in minutes","timeout_description":"Login Cookie and JWT lifetime in minutes. Does not change scan or network timeouts.","timeout_label":"Expiration","timeout_limit_for_scan":"Scan / remote library timeout","timeout_limit_for_scan_description":"Timeout for scanning files or accessing remote libraries, in seconds. Comigo stops the current file or remote request after this time. Default is 20 seconds.","tls_crt":"TLS/SSL certificate file path","tls_enable":"Enable HTTPS; requires both --tls-crt and --tls-key","tls_key":"TLS/SSL key file path","tui_backend_failed":"Backend start failed, check log panel.","tui_btn_copy_url":"Copy URL","tui_btn_open_browser":"Open Local","tui_btn_terminal_reader":"Terminal Read","tui_controls_hint":"Enter/Space: terminal read, Backspace: back, Tab: switch focus, c image/ANSI","tui_cover_disabled":"Cover preview disabled","tui_cover_loading":"Loading cover...","tui_cover_no_selection":"No book selected","tui_cover_too_small":"Not enough preview space","tui_copy_failed":"Copy failed: %s","tui_current_size":"Current size: %dx%d","tui_entered_sub_shelf":"Entered sub-shelf: %s","tui_go_back":"Go back","tui_image_mode_ansi_enabled":"Switched to ANSI mode","tui_image_mode_incompatible":"This terminal is not compatible. Switch terminals or change settings.","tui_image_mode_native_enabled":"Switched to image mode: %s","tui_log_scrolling":"-- Scrolling %d/%d --","tui_mode_flip":"Flip","tui_mode_scroll":"Scroll","tui_modal_ok":"OK","tui_modal_title_notice":"Notice","tui_no_logs":"No logs","tui_no_shelf_content":"No books found","tui_no_url_available":"No URL available","tui_open_browser_failed":"Failed to open browser: %s","tui_opened_url":"Opened: %s","tui_opening_url":"Opening: %s","tui_page_count":"%d page(s)","tui_panel_log":"Logs","tui_panel_preview":"Preview","tui_panel_shelf":"Shelf","tui_path_prefix":"Path: ","tui_qr_gen_failed":"QR code generation failed","tui_qr_selected":"Selected: %s","tui_qr_shelf_url":"Shelf URL:","tui_qr_unavailable":"QR code not available","tui_readable_books_count":"%d readable book(s)","tui_root_dir":"Root","tui_service_started":"ComiGo service started. Shelf and logs will update continuously.","tui_shelf_empty":"Shelf is empty","tui_shelf_empty_hint":"Wait for scan to complete, or check store path settings.","tui_shelf_not_initialized":"Shelf not initialized","tui_shelf_waiting_hint":"Top shelf will appear after scanning.","tui_shelf_waiting_init":"Waiting for shelf to initialize...","tui_starting_service":"Starting ComiGo service...","tui_status_failed":"Start failed","tui_status_running":"Running","tui_status_starting":"Starting","tui_sub_shelf_items":"Sub-shelf | %d item(s)","tui_sub_shelf_no_content":"No content in current sub-shelf","tui_sub_shelf_not_found":"Sub-shelf not found","tui_tag_back":"[Back]","tui_tag_book":"[Book]","tui_tag_group":"[Sub]","tui_tag_store":"[Store]","tui_terminal_too_small":"Terminal too small, resize to at least %dx%d.","tui_terminal_reader_auto_hint":"Auto %ds  +/- adjust interval  a stop  f fullscreen  c image/ANSI  q back","tui_terminal_reader_auto_interval":"Auto page interval: %d seconds","tui_terminal_reader_auto_reached_end":"Reached last page, auto page stopped","tui_terminal_reader_auto_started":"Auto page started: %d seconds","tui_terminal_reader_auto_stopped":"Auto page stopped","tui_terminal_reader_hint":"Up/Left/PgUp prev  Down/Right/PgDn/Space next  f fullscreen  a auto  c image/ANSI  q back","tui_terminal_reader_loading":"Loading page...","tui_terminal_reader_no_book":"Select a book before terminal reading","tui_terminal_reader_no_pages":"This book has no displayable pages","tui_terminal_reader_page_missing":"Page not found","tui_type_audio":"Audio","tui_type_html":"HTML File","tui_type_raw":"Raw File","tui_type_video":"Video","tui_url_copied":"URL copied: %s","type_or_paste_content":"Type or paste content","ui_suggest_reload_default":"Server data has changed. Reload the page to see the latest UI?","ui_suggest_reload_reason_auto_library_rescan_done":"Scheduled library scan finished. The page will reload automatically.","ui_suggest_reload_reason_debug_toggle":"Debug mode changed. Reload the page to show the related settings?","ui_suggest_reload_reason_library_rescan_done":"Library scan finished. The page will reload automatically.","ui_suggest_reload_reason_login_settings_changed":"Login settings updated. Reload the page?","ui_suggest_reload_reason_plugins_changed":"Plugins changed. Reload the page to apply?","ui_suggest_reload_reason_server_config_changed":"Network or server settings changed. Reload the page?","ui_suggest_reload_reason_single_store_rescan_done":"This library has been rescanned. The page will reload automatically.","unable_to_extract_images_from_pdf":"Unable to extract images from PDF.","unknown":"Unknown","unregister_context_menu":"Unregister context menu: Open with Comigo","unregister_file_association":"Unregister archive file association","unregister_folder_context_menu":"Unregister folder context menu: Open with Comigo","unsupported_file_type":"Unsupported file type:","upgrade_already_latest":"Already up to date (local %s, remote %s).","upgrade_archive_unsupported":"Unsupported archive format: %s","upgrade_binary_not_found":"Could not find comi or comi.exe in the archive.","upgrade_checking_release":"Checking for latest release\u2026","upgrade_download_failed":"Download failed: %v","upgrade_downloading":"Downloading: %s","upgrade_extract_failed":"Extract failed: %v","upgrade_fetch_release_failed":"Failed to fetch release info: %v","upgrade_http_status":"Request failed: HTTP %s","upgrade_invalid_version_compare":"Cannot compare versions (local %q, remote %q); skipping upgrade.","upgrade_new_version":"New version %s (current %s), downloading\u2026","upgrade_no_matching_asset":"No matching package for this system in release (%s).","upgrade_replace_failed":"Failed to replace executable: %v","upgrade_success":"Upgrade complete. Please restart to run the new version.","upgrade_tray_dmg_failed":"Failed to process macOS disk image: %v","upgrade_tray_failed":"Tray upgrade failed: %v","upgrade_tray_no_asset":"No tray installer found for this platform.","upgrade_tray_restart_failed":"Failed to restart after upgrade: %v","upgrade_unsupported_arch":"Self-upgrade is not supported on this OS/arch: %s/%s","err_remote_comigo_unsupported_version":"Remote Comigo version \\"%s\\" is unsupported. Upgrade to %s or later.","upload_disable_hint":"File upload feature has been disabled","upload_create_file_failed":"Unable to create file %s","upload_file_too_large":"File %s exceeds the size limit","upload_file_type_not_allowed":"File type is not allowed: %s (type: %s)","upload_failed_network_error":"Upload failed: Network error","upload_file":"Upload File","upload_no_files":"No files were uploaded","upload_open_file_failed":"Unable to open file %s","upload_page":"Upload Page","upload_parse_form_failed":"Failed to parse upload form","upload_save_database_failed":"Failed to save database: %s","upload_save_file_failed":"Unable to save file %s","upload_scan_failed":"Failed to scan upload directory: %s","uploading":"Uploading...","use_cache":"Local image cache","use_cache_description":"Enable local image extraction cache, disabled by default.","username":"Username","value_already_exists_do_not_add_again":"The value already exists. Please do not add it again.","verify_link":"Verify link","view_all_reading_history":"View All Reading History","webp_setting_error":"webp setting error","webp_setting_save_completed":"Successfully saved webp settings.","websocket_error":"websocket error:","width_use_fixed_value":"Landscape Mode Width: Fixed Value","width_use_percent":"Landscape Mode Width: Percentage","working_directory":"current working directory","zip_encode":"Manually specify ZIP file encoding (e.g., gbk, shiftjis)","zip_file_text_encoding":"Not UTF-8","zip_file_text_encoding_description":"Encoding for non-UTF-8 ZIP names, such as gbk or shiftjis. Changing it automatically rescans local ZIP books.","server_control":"Server control","online_users":"Online users","online_devices":"Online devices","active_connections":"Active connections","server_books":"Books","server_version":"Version","server_refresh":"Refresh status","server_restart":"Restart server","server_restarting":"Restarting server\u2026","server_receive_rate":"Receive rate","server_send_rate":"Send rate","server_received":"Received","server_sent":"Sent","server_traffic_total":"Total this run","server_traffic_description":"HTTP body traffic since process start; resets when the process restarts. Rates average the last 5 seconds.","server_copy_url":"Copy reading URL","server_show_qr":"Reading QR code","server_check_update":"Check for updates","server_release_page":"View release page","server_update_unchecked":"Updates not checked","server_update_unknown":"Cannot compare development version","server_update_available":"Update available","server_update_latest":"Up to date","server_url_copied":"Reading URL copied","server_copy_failed":"Copy failed; please copy the URL manually","no_default_library":"Do not add a default library automatically","autostart_label":"Start automatically","autostart_description":"Start this Comigo edition when you log in. Changing this does not interrupt the current session.","autostart_unavailable":"Startup state is unavailable, or user services are not supported.","autostart_failed":"Unable to change automatic startup.","cli_run":"Run Comigo in the foreground","cli_start":"Start Comigo in the background (alias: go)","cli_stop":"Stop CLI processes; select one or all when several match","cli_reload":"Reload the running process from TOML (--config selects its configuration directory)","cli_upgrade":"Upgrade Comigo to the latest version","cli_version":"Print the version","cli_start_failed":"Background startup failed; see %s: %v","cli_started":"Comigo is ready and running in the background (PID %d, actual port %d); reading URL: %s; log: %s","cli_not_running":"No running Comigo instance found","cli_stop_timeout":"Timed out waiting for Comigo to stop","cli_reload_no_config":"No configuration file to reload; use --config to specify a TOML file","err_tls_certificate_required":"TLS requires both valid certificate and key files.","err_auto_tls_requirements":"Auto TLS requires a valid domain and LAN access and cannot be combined with custom TLS.","cli_multiple_processes":"Multiple instances are running; use --port to select the startup port.","cli_flags_scope":"Startup flags apply to run/start or the default entry. stop lists local CLI processes across configuration directories; --config and --port narrow the targets. reload uses --config to locate configuration and --port to select the startup port.","cli_process_commands_only":"Process commands start/go, stop and reload are available only in the comi CLI.","cli_status":"Show PID, state and ports of local CLI instances and name-matched candidates (aliases: ls, ps)","cli_status_running":"Running (PID %d, actual port %d); reading URL: %s","cli_status_process":"Name match only (PID %d); listening ports: %s (Comigo identity and reader readiness unconfirmed)","cli_status_no_listener":"no listening ports found","cli_status_ports_unavailable":"unavailable (permissions or unsupported platform)","cli_status_scan_failed":"Cannot enumerate local processes: %v","cli_status_details":"comi status, comi ls and comi ps are identical: they search across configuration directories without filtering by --config or --port. The querying PID and recognizable query, help and management invocations are excluded. Instances verified by a local control-channel token and PID show the current reader port and URL, including port changes after reload; stale state files do not count as running instances. Other processes named comi / comi.exe are unconfirmed candidates showing TCP listening ports available from the OS (possibly including internal control ports). A name match does not establish Comigo identity; stop cannot stop these candidates. macOS, Linux and Windows are supported, subject to OS permissions; unreadable command lines prevent excluding other temporary invocations. Candidate port lookup on macOS requires lsof; non-CGO builds have limitations with spaces in arguments and relative configuration paths. This command is for CLI instances, not Desktop or Tray.","cli_start_timeout":"Background startup timed out","cli_control_initialized":"Process control is already initialized","cli_control_invalid_address":"Invalid local control address","cli_invalid_port":"Invalid port: %d","cli_stop_none":"No matching Comigo process to stop.","cli_stop_select":"Select a Comigo process to stop:","cli_stop_candidate":"PID %d, port(s): %s","cli_stop_all":"Stop all listed processes","cli_stop_prompt":"Enter a number (Ctrl+C to cancel): ","cli_stop_invalid_selection":"Invalid selection. Enter one of the numbers listed.","cli_stop_cancelled":"Stop cancelled; no processes were stopped.","cli_stopped":"Stopped Comigo (PID %d, port(s): %s).","cli_stop_failed":"Failed to stop Comigo (PID %d, port(s): %s): %v","cli_stop_error":"Unable to stop Comigo: %v","cli_stop_unmanaged":"The authenticated control channel is unavailable; this process cannot be stopped safely.","epub_reader":"EPUB Reader","epub_shelf":"Library","epub_open":"Open another EPUB","epub_download":"Download original EPUB","epub_inherit":"Match theme","epub_direction":"Page direction","epub_auto":"Book default","epub_ltr":"Left to right","epub_rtl":"Right to left","epub_fullscreen":"Toggle fullscreen","epub_gestures":"Tap either side to turn pages or the center for reading settings.","epub_local_hint":"Choose or drop an EPUB for text and illustrated books. Files stay in your browser and are never uploaded.","epub_comic_reader":"Open comic reader (ZIP / images / PDF)","epub_contents":"Contents","epub_font_size":"Text size","epub_theme":"Theme","epub_light":"Light","epub_sepia":"Sepia","epub_dark":"Dark","epub_previous":"Previous","epub_next":"Next","epub_position":"Section {{chapter}} / {{chapters}} \xb7 Page {{page}} / {{pages}}","epub_chapter":"Section {{number}}","epub_loading":"Opening EPUB\u2026","epub_open_error":"Could not open this EPUB. Check that the file is complete and not encrypted.","epub_chapter_error":"Could not open this section. Choose another section or reopen the file.","epub_select_epub":"Please choose an .epub file.","epub_storage_unavailable":"Your browser cannot save the reading position. You can continue reading.","enable_single_instance":"Enable single instance mode to ensure only one program instance runs at a time","generate_meta_data":"Generate metadata","generate_meta_data_description":"Generate book metadata. \\nNot currently in effect.","generate_metadata":"Generate metadata for books","log_another_instance_running":"Another instance is already running, sending args to it...","log_cache_hit_disk":"Cache hit (disk): %s","log_cache_mkdir_failed":"Failed to create cache directory: %v","log_cache_write_disk_failed":"Failed to write to disk cache: %v","log_cached_to_disk":"Cached to disk: %s -> %s","log_error_closing_listener":"Error closing listener: %v","log_failed_to_accept_connection":"Failed to accept connection: %v","log_failed_to_add_store_url":"Failed to add store url from config: %s","log_failed_to_decode_message":"Failed to decode message: %v","log_failed_to_handle_new_args":"Failed to handle new args: %v","log_failed_to_read_response":"Failed to read response, but message may have been sent: %v","log_received_and_processed_new_args":"Received and processed new args: %v","log_scheduler_interval_zero_no_scheduled_scan":"Scan interval is 0, no scheduled scanning","log_single_instance_server_started":"Single instance server started on: %s","log_successfully_sent_args":"Successfully sent args to existing instance: %v","log_warning_failed_to_set_socket_permissions":"Warning: failed to set socket permissions: %v","random_theme":"Force the frontend to use the random theme","print_all_ip":"Print all available network interface IP addresses","support_file_type":"Supported compressed packages","support_file_type_description":"When scanning a file, it is used to decide whether to skip or count it as a file suffix for book processing.","wails_delete_file_confirm_button_android":"Delete file","wails_delete_file_confirm_message_android":"Delete this book\'s source file? Android has no system trash here, so this removes the file directly.\\n\\n%s","wails_delete_file_success_android":"Deleted source file","wails_android_directory_picker_unsupported":"The Android build does not support choosing folders yet. Enter a remote library URL, or import files from the upload page.","tray_panel_nav_home":"Overview","tray_panel_nav_status":"Status","tray_panel_nav_service":"Service","tray_panel_nav_config":"Settings","tray_panel_reading":"Reading URL","tray_panel_qr":"QR code","tray_panel_open":"Open browser","tray_panel_copy":"Copy reading URL","tray_panel_refresh":"Refresh","tray_panel_server_status":"Server status","tray_panel_running":"Running","tray_panel_version":"Version","tray_panel_books":"Books","tray_panel_online_users":"Online users","tray_panel_connections":"Connections","tray_panel_received":"Received","tray_panel_sent":"Sent","tray_panel_total":"Total this run","tray_panel_traffic_note":"HTTP body traffic for this process. Resets on process restart; rates average the last 5 seconds.","tray_panel_external_access":"LAN sharing","tray_panel_external_note":"Allow access from LAN devices, or restrict access to this computer.","tray_panel_listen_address":"Listen address","tray_panel_config_file":"Comigo config file","tray_panel_config_memory":"In-memory configuration","tray_panel_config_missing":"File missing; loaded settings remain in memory.","tray_panel_manage_config":"Manage settings","tray_panel_github":"GitHub project","tray_panel_website":"Website (recommended in mainland China)","tray_panel_error":"Action failed","tray_panel_done":"Done","tray_panel_language":"Language","tray_panel_libraries":"Libraries","tray_panel_show_reader":"Open reader","tray_panel_rescan":"Rescan library","tray_panel_config_directory":"Open config folder","tray_panel_close":"Close panel","tray_panel_auto":"System language","tray_unavailable":"No system tray host is available. Enable a StatusNotifier/AppIndicator host or use the CLI version.","err_book_id_conflict":"Book ID %s belongs to another book; refusing to overwrite it.","err_book_id_exhausted":"Unable to allocate a unique book ID.","cleanup_title":"Clean up invalid data","cleanup_busy":"Checking or cleaning\u2026","cleanup_description":"Preview and remove invalid indexes, covers, image data and cached remote files.","cleanup_scope":"Removes invalid indexes and their reading records, orphaned caches and obsolete scan failures. Source books, recoverable old indexes and offline libraries are preserved. Rescan remote libraries first to detect deleted books. The size estimate excludes database compaction.","cleanup_files":"Cache / index files","cleanup_bytes":"Estimated file space freed","cleanup_books":"Invalid book / group records","cleanup_pages":"Associated or orphaned pages","cleanup_bookmarks":"Associated or orphaned bookmarks","cleanup_failures":"Obsolete scan failures","cleanup_skipped":"Skipped {{count}} uncertain checks (offline, symlinked, overlapping paths or incomplete indexes); related data is preserved.","cleanup_samples":"Cleanup examples (up to 20)","cleanup_empty":"No invalid data found.","cleanup_confirm":"Confirm cleanup","cleanup_changed":"Data has changed. Close this dialog and preview again.","cleanup_failed":"Checking or cleanup failed. Some items may have been removed. Preview again before retrying.","cleanup_done":"Cleaned {{files}} files ({{bytes}}), {{books}} book/group records and {{records}} page/bookmark/scan records.","log_cleanup_sqlite_reclaim_failed":"Data cleanup completed, but SQLite space reclamation did not finish: %v"}');


var $a1928cf90c769334$exports = {};
$a1928cf90c769334$exports = JSON.parse('{"404notfound":"404 \u9875\u9762\u672A\u627E\u5230","add":"\u6DFB\u52A0","add_bookmark":"\u6DFB\u52A0\u4E66\u7B7E","admin_account_setup":"\u7BA1\u7406\u8D26\u53F7\u5BC6\u7801","admin_account_setup_description":"\u53EF\u5728\u8FD9\u91CC\u914D\u7F6E\u7BA1\u7406\u5458\u8D26\u53F7\u5BC6\u7801\u3002\u8BBE\u7F6E\u7528\u6237\u540D\u548C\u5BC6\u7801\u540E\u4F1A\u81EA\u52A8\u542F\u7528\u767B\u5F55\u4FDD\u62A4\uFF0C\u5F71\u54CD\u8BA4\u8BC1\u7684\u6539\u52A8\u4FDD\u5B58\u540E\u9700\u8981\u91CD\u65B0\u767B\u5F55\u3002","already_first_book":"\u5DF2\u662F\u7B2C\u4E00\u672C","already_last_book":"\u5DF2\u662F\u6700\u540E\u4E00\u672C","audio":"\u97F3\u9891","auto_align":"\u81EA\u52A8\u5BF9\u9F50\u753B\u9762","auto_bookmark":"\u81EA\u52A8\u4E66\u7B7E","auto_crop":"\u81EA\u52A8\u5207\u8FB9","auto_crop_num":"\u5207\u8FB9\u9608\u503C: ","auto_flip_interval":"\u95F4\u9694:","auto_flip_pause_flip":"\u6682\u505C\u81EA\u52A8\u7FFB\u9875","auto_flip_pause_scroll":"\u6682\u505C\u81EA\u52A8\u6EDA\u52A8","auto_flip_seconds":"\u79D2","auto_flip_start_flip":"\u5F00\u59CB\u81EA\u52A8\u7FFB\u9875","auto_flip_start_scroll":"\u5F00\u59CB\u81EA\u52A8\u6EDA\u52A8","auto_hide_toolbar":"\u81EA\u52A8\u9690\u85CF\u5DE5\u5177\u680F","auto_https_cert":"\u4F7F\u7528 Let\'s Encrypt \u81EA\u52A8\u7B7E\u53D1\u8BC1\u4E66\uFF1B\u9700\u6709\u6548\u57DF\u540D\u3001\u5916\u7F51\u53EF\u8FBE\u53CA\u7ED1\u5B9A 443 \u7684\u6743\u9650","BasePath":"\u53CD\u5411\u4EE3\u7406\u57FA\u7840\u8DEF\u5F84","BasePath_Description":"\u53CD\u5411\u4EE3\u7406\u57FA\u7840\u8DEF\u5F84\uFF0C\u4F8B\u5982 /some/path\u3002\u7559\u7A7A\u8868\u793A\u6839\u8DEF\u5F84 /\uFF0C\u4FEE\u6539\u540E\u9700\u8981\u91CD\u542F\u670D\u52A1\u3002","base_path":"\u53CD\u5411\u4EE3\u7406\u57FA\u7840\u8DEF\u5F84","base_path_description":"\u53CD\u5411\u4EE3\u7406\u57FA\u7840\u8DEF\u5F84\uFF0C\u4F8B\u5982 /some/path\u3002\u7559\u7A7A\u8868\u793A\u6839\u8DEF\u5F84 /\uFF0C\u4FEE\u6539\u540E\u9700\u8981\u91CD\u542F\u670D\u52A1\u3002","auto_play_next":"\u81EA\u52A8\u4E0B\u4E00\u66F2","auto_rescan_disabled_hint":"\u81EA\u52A8\u91CD\u626B\u5DF2\u7981\u7528","auto_rescan_enabled_hint":"\u81EA\u52A8\u91CD\u626B\u5DF2\u542F\u7528\uFF0C\u7CFB\u7EDF\u5C06\u5B9A\u671F\u626B\u63CF\u4E66\u5E93","auto_rescan_interval_minutes":"\u81EA\u52A8\u91CD\u626B\u95F4\u9694\uFF08\u5206\u949F\uFF09\uFF0C0 \u7981\u7528","auto_rescan_interval_minutes_desc":"\u5B9A\u671F\u626B\u63CF\u4E66\u5E93\u95F4\u9694\u65F6\u95F4\u3002\u5355\u4F4D\u4E3A\u5206\u949F\u3002\u9ED8\u8BA4\u4E3A 0\uFF0C\u8868\u793A\u7981\u7528\u5B9A\u671F\u626B\u63CF","auto_rescan_started":"\u81EA\u52A8\u626B\u63CF\u5DF2\u542F\u52A8\uFF0C\u95F4\u9694: %d \u5206\u949F","auto_rescan_stopped":"\u81EA\u52A8\u626B\u63CF\u5DF2\u505C\u6B62","auto_scroll_distance":"\u6EDA\u52A8\u8DDD\u79BB:","auto_tls_disabled_custom_cert_set":"\u5DF2\u8BBE\u7F6E\u81EA\u5B9A\u4E49\u8BC1\u4E66\uFF0C\u5DF2\u7981\u7528\u81EA\u52A8 TLS\u3002","auto_tls_disabled_invalid_domain":"\u81EA\u52A8 TLS \u9700\u8981\u6709\u6548\u7684\u57DF\u540D\u624D\u80FD\u5DE5\u4F5C\uFF0C\u5DF2\u7981\u7528\u81EA\u52A8 TLS\u3002","auto_tls_disabled_lan_access_off":"\u7981\u7528\u5C40\u57DF\u7F51\u8BBF\u95EE\u65F6\uFF0C\u5DF2\u7981\u7528\u81EA\u52A8 TLS\u3002","back_button":"\u8FD4\u56DE\u6309\u94AE","bookmark_added":"\u4E66\u7B7E\u5DF2\u6DFB\u52A0","bookmark_deleted":"\u5DF2\u5220\u9664","bookmark_deleted_successfully":"\u4E66\u7B7E\u5220\u9664\u6210\u529F","bookmark_exists":"\u8BE5\u9875\u5DF2\u6709\u4E66\u7B7E","bookmark_updated_successfully":"\u4E66\u7B7E\u66F4\u65B0\u6210\u529F","browser_not_support_audio":"\u60A8\u7684\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u97F3\u9891\u64AD\u653E","browser_not_support_video":"\u60A8\u7684\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u89C6\u9891\u64AD\u653E","cache_dir":"\u672C\u5730\u7F13\u5B58\u6587\u4EF6\u5939","cache_dir_description":"\u56FE\u7247\u7F13\u5B58\u76EE\u5F55\uFF1B\u4E0D\u5B58\u5728\u65F6\u81EA\u52A8\u521B\u5EFA\uFF0C\u7559\u7A7A\u4F7F\u7528\u7CFB\u7EDF\u4E34\u65F6\u76EE\u5F55\u3002\u521B\u5EFA\u5931\u8D25\u65F6\u4E0D\u4FDD\u5B58\u4FEE\u6539\u3002","cache_file_clean":"\u9000\u51FA\u65F6\u6E05\u7406\u5F53\u524D\u4E66\u5E93\u7684\u56FE\u7247\u7F13\u5B58\uFF0C\u4E0D\u6E05\u7406\u5176\u4ED6\u6587\u4EF6","cache_file_dir":"\u56FE\u7247\u7F13\u5B58\u76EE\u5F55\uFF0C\u81EA\u52A8\u521B\u5EFA\uFF1B\u7559\u7A7A\u4F7F\u7528\u7CFB\u7EDF\u4E34\u65F6\u76EE\u5F55","cache_file_enable":"\u662F\u5426\u4FDD\u5B58web\u56FE\u7247\u7F13\u5B58\uFF0C\u53EF\u52A0\u5FEB\u4E8C\u6B21\u8BFB\u53D6\u4F46\u4F1A\u5360\u7528\u786C\u76D8\u7A7A\u95F4","cancel":"\u53D6\u6D88","cannot_listen":"\u65E0\u6CD5\u76D1\u542C\u7AEF\u53E3\uFF1A","check_image_completed":"\u56FE\u7247\u89E3\u6790\u5B8C\u6210\u3002","check_image_error":"\u5206\u8FA8\u7387\u5206\u6790\u51FA\u9519\uFF1A","check_image_start":"\u5F00\u59CB\u89E3\u6790\u56FE\u7247\u2026\u2026","check_port_error":"\u68C0\u6D4B\u7AEF\u53E3\u51FA\u9519\uFF1A%v","clear_cache_exit":"\u9000\u51FA\u65F6\u6E05\u7406","clear_cache_exit_description":"\u9000\u51FA\u65F6\u5220\u9664\u5F53\u524D\u4E66\u5E93\u7684\u56FE\u7247\u7F13\u5B58\uFF0C\u4E0D\u6E05\u7406\u5176\u4ED6\u6587\u4EF6\u3002","clear_temp_file_completed":"\u4E34\u65F6\u6587\u4EF6\u6E05\u7406\u6210\u529F\uFF1A","client_count":"\u5BA2\u6237\u7AEF\u6570","comic_mode":"\u7F8E\u6F2B\uFF08\u5DE6\u5F00\u672C\uFF09","comigo_example":"  comi book.zip\\n\\n\u8BBE\u5B9A\u7F51\u9875\u670D\u52A1\u7AEF\u53E3\uFF08\u9ED8\u8BA41234\uFF09\uFF1A\\n  comi -p 2345 book.zip\\n\\n\u4E0D\u6253\u5F00\u6D4F\u89C8\u5668\uFF08windows\uFF09\uFF1A\\n  comi -o=false book.zip\\n\\n\u6307\u5B9A\u591A\u4E2A\u53C2\u6570\uFF1A\\n  comi -p 2345 --host example.com test.zip\\n","comigo_use":"comi","comigo_xyz_cli_install_cn_desc":"\u4E2D\u56FD\u5927\u9646\u7528\u6237\u63A8\u8350\uFF1A","comigo_xyz_cli_install_copied":"\u5DF2\u590D\u5236","comigo_xyz_cli_install_copy":"\u590D\u5236","comigo_xyz_cli_install_title":"\u4E00\u952E\u5B89\u88C5\u547D\u4EE4\u884C\u7248\uFF1A","comigo_xyz_description":"\u5728\u6240\u6709\u8BBE\u5907\u4E0A\u770B\u6F2B\u753B\u3002\u65E0\u8BBA\u7535\u8111\u8FD8\u662F\u624B\u673A\uFF0CWindows\u8FD8\u662FLinux\u3001MacOS","comigo_xyz_docker_deploy_title":"\u4F7F\u7528Docker\u90E8\u7F72\uFF1A","comigo_xyz_download":"\u2B07\uFE0F \u4E0B\u8F7D","comigo_xyz_macos_damaged_tip_body":"\u5982\u679C macOS \u63D0\u793A\u5E94\u7528\u201C\u5DF2\u635F\u574F\uFF0C\u65E0\u6CD5\u6253\u5F00\uFF0C\u5E94\u8BE5\u79FB\u5230\u5E9F\u7EB8\u7BD3\u201D\uFF0C\u901A\u5E38\u4E0D\u662F\u4E0B\u8F7D\u6587\u4EF6\u771F\u7684\u635F\u574F\u3002\u5C06 App \u62D6\u5165\u201C\u5E94\u7528\u7A0B\u5E8F\u201D\u540E\u6267\u884C\uFF1A","comigo_xyz_macos_damaged_tip_title":"macOS \u5E94\u7528\u635F\u574F\u63D0\u793A","comigo_xyz_feature_cross_platform":"\uD83C\uDF10 \u8DE8\u5E73\u53F0","comigo_xyz_feature_cross_platform_desc":"\u5355\u4E2A\u6587\u4EF6\uFF0C\u65E0\u9700\u5B89\u88C5\u3001\u652F\u6301 Linux\u3001Windows\u3001Mac OS \u4E09\u5927\u64CD\u4F5C\u7CFB\u7EDF","comigo_xyz_feature_download":"\uD83D\uDCE5 \u7528\u6CD5\u7075\u6D3B","comigo_xyz_feature_download_desc":"\u652F\u6301\u8FDC\u7A0BComigo\u4E66\u5E93\uFF0C\u4E5F\u53EF\u6253\u5305\u4E0B\u8F7D\u56FE\u7247\u6587\u4EF6\u5939\uFF0C\u8F6C\u6362\u4E3A EPUB \u683C\u5F0F","comigo_xyz_feature_format":"\uD83D\uDCDA \u591A\u683C\u5F0F\u652F\u6301","comigo_xyz_feature_format_desc":"\u652F\u6301 ZIP\u3001RAR\u3001CBZ\u3001EPUB\u3001PDF \u7B49\u591A\u79CD\u6F2B\u753B\u683C\u5F0F","comigo_xyz_feature_history":"\uD83D\uDCDC \u9605\u8BFB\u5386\u53F2","comigo_xyz_feature_history_desc":"\u81EA\u52A8\u8BB0\u5F55\u9605\u8BFB\u5386\u53F2\uFF0C\u65B9\u4FBF\u7EED\u8BFB","comigo_xyz_feature_media":"\uD83C\uDFAC \u5A92\u4F53\u64AD\u653E","comigo_xyz_feature_media_desc":"\u5185\u7F6E\u97F3\u9891\u3001\u89C6\u9891\u64AD\u653E\u5668","comigo_xyz_feature_plugin":"\uD83D\uDD0C \u63D2\u4EF6\u7CFB\u7EDF","comigo_xyz_feature_plugin_desc":"\u652F\u6301\u81EA\u52A8\u7FFB\u9875\u3001\u65F6\u949F\u7B49\u63D2\u4EF6\uFF0C\u53EF\u6269\u5C55\u81EA\u5B9A\u4E49\u63D2\u4EF6","comigo_xyz_feature_reading_modes":"\uD83D\uDD04 \u591A\u79CD\u9605\u8BFB\u6A21\u5F0F","comigo_xyz_feature_reading_modes_desc":"\u652F\u6301\u7FFB\u9875\u9605\u8BFB\u548C\u5377\u8F74\u9605\u8BFB\uFF0C\u6EE1\u8DB3\u4E0D\u540C\u9605\u8BFB\u4E60\u60EF","comigo_xyz_feature_responsive":"\uD83D\uDCF1 \u54CD\u5E94\u5F0F\u8BBE\u8BA1","comigo_xyz_feature_responsive_desc":"\u9002\u914D\u684C\u9762\u7AEF\u548C\u79FB\u52A8\u7AEF\uFF0C\u591A\u8BBE\u5907\u5B9E\u65F6\u540C\u6B65\u7FFB\u9875","comigo_xyz_feature_security":"\uD83D\uDD12 \u5B89\u5168\u53EF\u9760","comigo_xyz_feature_security_desc":"\u652F\u6301 HTTPS \u548C\u7528\u6237\u8BA4\u8BC1\uFF0C\u5185\u7F6ETailscale\u8FDC\u7A0B\u8BBF\u95EE","comigo_xyz_github_button":"\u8BBF\u95EE GitHub \u9879\u76EE","comigo_xyz_no_install_title":"\u4F60\u751A\u81F3\u4E0D\u7528\u5B89\u88C5\uFF1A","comigo_xyz_quick_start":"\u5FEB\u901F\u5F00\u59CB","comigo_xyz_quick_start_step1":"\u4E0B\u8F7D\u5E76\u8FD0\u884C Comigo \u7A0B\u5E8F","comigo_xyz_quick_start_step2":"\u914D\u7F6E\u60A8\u7684\u4E66\u5E93\u8DEF\u5F84","comigo_xyz_quick_start_step3":"\u5F00\u59CB\u4EAB\u53D7\u9605\u8BFB\uFF01","comigo_xyz_subtitle":"\u968F\u5904\u53EF\u7528\u7684\u6F2B\u753B\u9605\u8BFB\u5668\u3002","comigo_xyz_download_tray":"\u6258\u76D8\u7248 {{arch}}","comigo_xyz_download_desktop":"\u684C\u9762\u7248 {{arch}}","comigo_xyz_download_cli":"\u547D\u4EE4\u884C\u7248 {{arch}}","comigo_xyz_download_deb":"Debian/Ubuntu {{arch}}","comigo_xyz_try_offline_or_add_pwa":"\uD83D\uDCF4 \u79BB\u7EBF\u6A21\u5F0F/PWA\u5E94\u7528","completed_and_load_full":"\u5DF2\u7ECF\u9605\u8BFB\u5230\u6700\u540E\u4E00\u9875\uFF0C\u70B9\u51FB\u4E0B\u9762\u6309\u94AE\u52A0\u8F7D\u5168\u672C","completed_extract":"\u89E3\u538B\u5B8C\u6210\uFF1A","compress_image":"\u538B\u7F29\u56FE\u7247","config":"\u6307\u5B9A\u914D\u7F6E\u6587\u4EF6","config_manager":"\u914D\u7F6E\u6587\u4EF6\u7BA1\u7406","config_manager_description":"\u70B9\u51FBSave\uFF0C\u4F1A\u5C06\u5F53\u524D\u914D\u7F6E\u4E0A\u4F20\u5230\u670D\u52A1\u5668\uFF0C\u5E76\u8986\u76D6\u5DF2\u7ECF\u5B58\u5728\u7684\u8BBE\u7F6E\u6587\u4EF6\u3002","config_storage_location_prompt":"\u8BF7\u9009\u62E9\u914D\u7F6E\u6587\u4EF6\u5B58\u50A8\u7684\u4F4D\u7F6E:","confirm":"\u786E\u5B9A","confirm_delete_bookmark":"\u786E\u5B9A\u5220\u9664\u6B64\u9605\u8BFB\u8BB0\u5F55\uFF1F","confirm_delete_store":"\u786E\u8BA4\u5220\u9664\u4E66\u5E93\uFF1F\u8FD9\u5C06\u540C\u65F6\u5220\u9664\u8BE5\u4E66\u5E93\u7684\u6240\u6709\u4E66\u7C4D\u6570\u636E","confirm_logout":"\u786E\u8BA4\u8981\u9000\u51FA\u767B\u5F55\u5417\uFF1F","confirm_reset_settings":"\u786E\u8BA4\u8981\u91CD\u7F6E\u672C\u5730\u8BBE\u7F6E\u5417\uFF1F","connected":"\u5DF2\u8FDE\u63A5","connection_status":"\u8FDE\u63A5\u72B6\u51B5","content_empty_please_enter_before_submit":"\u5185\u5BB9\u4E3A\u7A7A\uFF0C\u8BF7\u8F93\u5165\u5185\u5BB9\u540E\u63D0\u4EA4","context_menu_open_with_comigo":"\u4F7F\u7528Comigo\u6253\u5F00","continue_reading":"\u7EE7\u7EED\u9605\u8BFB","create_desktop_shortcut":"\u5728\u684C\u9762\u521B\u5EFA\u5FEB\u6377\u65B9\u5F0F","ctrl_c_hint":"\u6309 CTRL-C \u9000\u51FA","current_dir_scope":"\u5728\u5F53\u524D\u76EE\u5F55\u8FD0\u884C\u65F6\uFF08\u5C40\u90E8\u6709\u6548\uFF09","current_password":"\u5F53\u524D\u5BC6\u7801","err_current_password_incorrect":"\u5F53\u524D\u5BC6\u7801\u4E0D\u6B63\u786E","current_user_scope":"\u5F53\u524D\u767B\u5F55\u7528\u6237\u6709\u6548\uFF08\u5168\u5C40\u6709\u6548\uFF09","debug":"\u5F00\u542FDebug\u6A21\u5F0F","debug_description":"\u542F\u7528Debug,\u6253\u5370\u66F4\u591A\u8C03\u8BD5\u4FE1\u606F\u3002\u5E76\u67E5\u770B\u4E00\u4E9B\u672A\u5B8C\u6210\u7684\u9690\u85CF\u529F\u80FD\u76F8\u5173\u8BBE\u7F6E\u3002","debug_mode":"\u8C03\u8BD5\u6A21\u5F0F","default_prompt_message":"\u9ED8\u8BA4\u63D0\u793A\u4FE1\u606F","delete":"\u5220\u9664","delete_config_success":"\u5220\u9664\u8BBE\u7F6E\u6587\u4EF6\u6210\u529F","delete_record":"\u5220\u9664","delete_store":"\u5220\u9664\u4E66\u5E93","delete_store_success":"\u4E66\u5E93\u5220\u9664\u6210\u529F","disable":"\u7981\u7528","disable_lan":"\u7981\u7528\u5C40\u57DF\u7F51\u5171\u4EAB","disable_lan_description":"\u53EA\u5728\u672C\u673A\u63D0\u4F9B\u9605\u8BFB\u670D\u52A1\uFF0C\u4E0D\u5BF9\u5916\u5171\u4EAB","double_page_mode":"\u53CC\u9875\u6A21\u5F0F","double_page_width":"\u6A2A\u5C4F\u53CC\u9875\u5BBD\u5EA6:","download":"\u4E0B\u8F7D","download_as_epub":"EPUB\u6587\u4EF6","download_as_zip":"ZIP\u6587\u4EF6","download_portable_web_file":"\u4FBF\u643A\u7F51\u9875","download_raw_archive":"\u539F\u59CB\u6587\u4EF6","drag_or_click_to_upload":"\u5C06\u6587\u4EF6\u62D6\u62FD\u5230\u6B64\u5904\u6216\u70B9\u51FB\u9009\u62E9\u6587\u4EF6","enable":"\u542F\u7528","enable_database":"\u542F\u7528\u672C\u5730\u6570\u636E\u5E93\u4FDD\u5B58\u5DF2\u626B\u63CF\u7684\u4E66\u7C4D\u6570\u636E","enable_database_description":"\u542F\u7528\u672C\u5730\u6570\u636E\u5E93\uFF0C\u4FDD\u5B58\u626B\u63CF\u5230\u7684\u4E66\u7C4D\u6570\u636E\u3002","enable_database_label":"\u542F\u7528\u6570\u636E\u5E93","db_type":"\u6570\u636E\u5E93\u7C7B\u578B\uFF1Asqlite \u6216 postgres","db_dsn":"PostgreSQL \u8FDE\u63A5\u5B57\u7B26\u4E32","enable_file_upload":"\u542F\u7528\u6587\u4EF6\u4E0A\u4F20\u529F\u80FD","enable_funnel":"Funnel\u6A21\u5F0F","enable_plugin":"\u542F\u7528\u63D2\u4EF6\u7CFB\u7EDF","enable_plugin_description":"\u542F\u7528\u63D2\u4EF6\u7CFB\u7EDF\uFF0C\u5141\u8BB8\u5728\u9875\u9762\u4E2D\u63D2\u5165\u81EA\u5B9A\u4E49\u7684HTML\u3001CSS\u548CJavaScript\u4EE3\u7801(\u8BD5\u9A8C\u6027\u529F\u80FD)\u3002","enable_tailscale":"Tailscale\u5185\u7F51\u7A7F\u900F","enable_tailscale_description":"Tailscale\u5185\u7F51\u7A7F\u900F\u8BBE\u7F6E\uFF0C\u9996\u6B21\u8FDE\u63A5\uFF0C\u9700\u8981\u5728Tailscale\u63A7\u5236\u53F0\u9A8C\u8BC1\u3002","enable_upload":"\u542F\u7528\u4E0A\u4F20\u529F\u80FD","enable_upload_description":"\u542F\u7528\u4E0A\u4F20\u529F\u80FD\u3002","enabled_plugins":"\u5DF2\u542F\u7528\u63D2\u4EF6","epub_cannot_resort":"\u65E0\u6CD5\u5BF9epub\u6587\u4EF6\u91CD\u65B0\u6392\u5E8F\uFF1A","err_add_book_empty_bookid":"\u6DFB\u52A0\u4E66\u7C4D\u9519\u8BEF\uFF1ABookID\u4E3A\u7A7A","err_add_bookstore_key_exists":"\u6DFB\u52A0\u4E66\u5E93\u9519\u8BEF\uFF1A\u952E\u5DF2\u5B58\u5728 [%s]","err_add_bookstore_key_not_found":"\u6DFB\u52A0\u4E66\u5E93\u9519\u8BEF\uFF1A\u672A\u627E\u5230\u952E [%s]","err_add_config_failed":"\u6DFB\u52A0\u914D\u7F6E\u5931\u8D25","err_cannot_find_book_parentfolder":"\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D\uFF0CparentFolder=%s","err_cannot_find_book_topofshelf":"\u9519\u8BEF\uFF1A\u5728TopOfShelfInfo\u4E2D\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D","err_cannot_find_child_books":"\u65E0\u6CD5\u627E\u5230\u5B50\u4E66\u7C4D\u4FE1\u606F\uFF0CBookID\uFF1A%s","err_cannot_find_group":"\u65E0\u6CD5\u627E\u5230\u7EC4\uFF0Cid=%s","err_charset_not_found":"\u672A\u627E\u5230\u5B57\u7B26\u96C6","err_config_locked":"\u914D\u7F6E\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u4FEE\u6539","err_container_xml_empty":"container.xml\u5185\u5BB9\u4E3A\u7A7A","err_content_type_not_found":"\u5728\u7F13\u5B58\u4E2D\u672A\u627E\u5230contentType","err_countpages_pdf_invalid":"CountPagesOfPDF: \u65E0\u6548\u7684PDF: %s %s","err_delete_config_failed":"\u5220\u9664\u914D\u7F6E\u5931\u8D25","err_delete_store_failed":"\u5220\u9664\u4E66\u5E93\u5931\u8D25","err_deletebook_cannot_find":"DeleteBook\uFF1A\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D\uFF0Cid=%s","err_error_closing_network_listener":"\u5173\u95ED\u7F51\u7EDC\u76D1\u542C\u5668\u9519\u8BEF: %v","err_error_closing_tailscale_server":"\u5173\u95EDTailscale\u670D\u52A1\u5668\u9519\u8BEF: %v","err_error_stopping_tailscale_server":"\u505C\u6B62Tailscale\u670D\u52A1\u5668\u9519\u8BEF: %v","err_extract_path_not_found":"extractPath\u5728\u4E0A\u4E0B\u6587\u4E2D\u672A\u627E\u5230","err_failed_to_add_config_value":"\u6DFB\u52A0\u914D\u7F6E\u503C\u5931\u8D25: %v","err_failed_to_create_tailscale_funnel_listener":"\u521B\u5EFATailscale funnel\u76D1\u542C\u5668\u5931\u8D25 %s: %v","err_failed_to_create_tailscale_listener":"\u521B\u5EFATailscale\u76D1\u542C\u5668\u5931\u8D25 %s: %v","err_failed_to_create_tailscale_local_client":"\u521B\u5EFATailscale\u672C\u5730\u5BA2\u6237\u7AEF\u5931\u8D25: %v","err_failed_to_find_executable_path":"\u9519\u8BEF: \u65E0\u6CD5\u627E\u5230\u53EF\u6267\u884C\u6587\u4EF6\u8DEF\u5F84","err_failed_to_find_home_directory":"\u9519\u8BEF: \u65E0\u6CD5\u627E\u5230\u4E3B\u76EE\u5F55","err_failed_to_get_config_dir":"\u83B7\u53D6\u914D\u7F6E\u76EE\u5F55\u5931\u8D25: %v","err_failed_to_parse_bool":"\u65E0\u6CD5\u5C06 \'%s\' \u89E3\u6790\u4E3A bool: %v","err_failed_to_parse_int":"\u65E0\u6CD5\u5C06 \'%s\' \u89E3\u6790\u4E3A int: %v","err_failed_to_read_embedded_data":"\u8BFB\u53D6\u5D4C\u5165\u6570\u636E\u5931\u8D25: %v","err_failed_to_read_embedded_image":"\u8BFB\u53D6\u5D4C\u5165\u56FE\u7247\u5931\u8D25: %v","err_failed_to_run_tailscale":"\u8FD0\u884CTailscale\u5931\u8D25: %v","err_failed_to_set_config_value":"\u8BBE\u7F6E\u914D\u7F6E\u503C\u5931\u8D25: %v","err_field_cannot_set":"\u65E0\u6CD5\u5BF9\u5B57\u6BB5 \'%s\' \u8FDB\u884C\u8BBE\u7F6E","err_field_element_not_string":"\u5B57\u6BB5 \'%s\' \u7684\u5143\u7D20\u7C7B\u578B\u4E0D\u662F string","err_field_not_exists":"\u4E0D\u5B58\u5728\u540D\u4E3A \'%s\' \u7684\u5B57\u6BB5","err_field_not_slice_type":"\u5B57\u6BB5 \'%s\' \u4E0D\u662F\u5207\u7247\u7C7B\u578B","err_field_type_not_supported":"\u6682\u4E0D\u652F\u6301\u8BBE\u7F6E\u5B57\u6BB5 \'%s\' \u7684\u7C7B\u578B: %s","err_file_does_not_exist":"\u6587\u4EF6\u4E0D\u5B58\u5728:%s","err_file_not_found_in_archive":"\u5728\u538B\u7F29\u5305\u4E2D\u672A\u627E\u5230\u6587\u4EF6","err_file_not_rar_archive":"\u6587\u4EF6\u4E0D\u662FRAR\u538B\u7F29\u5305","err_file_not_zip_archive":"\u6587\u4EF6\u4E0D\u662FZIP\u538B\u7F29\u5305","err_funnel_mode_ports_only":"funnel\u6A21\u5F0F\u4EC5\u652F\u6301443\u30018443\u548C10000\u7AEF\u53E3","err_book_id_required":"book_id \u4E0D\u80FD\u4E3A\u7A7A","err_book_not_found":"\u672A\u627E\u5230\u4E66\u7C4D\uFF0CID:%s","err_delete_bookmark_failed":"\u5220\u9664\u4E66\u7B7E\u5931\u8D25","err_getbook_cannot_find":"GetBook\uFF1A\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D\uFF0Cid=%s","err_getbookmark_cannot_find":"GetBookMark\uFF1A\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D\uFF0Cid=%s","err_getbookshelf_error":"GetBookShelf\u9519\u8BEF: %v","err_getdata_from_epub_error":"getDataFromEpub\u9519\u8BEF\u3002epubPath:%s  needFile:%s","err_getparentbook_cannot_find":"GetParentBook: \u65E0\u6CD5\u901A\u8FC7childID\u627E\u5230\u4E66\u7C4D=%s","err_imageresize_maxheight_error":"ImageResizeByMaxHeight \u9519\u8BEF maxHeight(%d) > sourceHeight(%d)","err_imageresize_maxwidth_error":"ImageResizeByMaxWidth \u9519\u8BEF maxWidth(%d) > sourceWidth(%d)","err_imaging_decode_error":"imaging.Decode() \u9519\u8BEF","err_imaging_encode_error":"imaging.Encode() \u9519\u8BEF","err_internal_server":"\u670D\u52A1\u5668\u5185\u90E8\u9519\u8BEF","err_invalid_json_request":"\u65E0\u6548\u7684 JSON \u8BF7\u6C42","err_mark_type_invalid":"\u65E0\u6548\u7684 mark_type\uFF1A\u5FC5\u987B\u662F \'auto\' \u6216 \'user\'","err_mark_type_required":"mark_type \u4E0D\u80FD\u4E3A\u7A7A","err_invalid_number":"\u8BF7\u8F93\u5165\u6709\u6548\u7684\u6570\u5B57","err_invalid_store_path":"\u65E0\u6548\u7684\u4E66\u5E93\u8DEF\u5F84: %s","err_jpeg_encode_error":"digestImage jpeg.Encode() \u9519\u8BEF","err_login_required":"\u8BF7\u5148\u767B\u5F55","err_must_be_nonempty_config_pointer":"\u5FC5\u987B\u662F\u4E00\u4E2A\u975E\u7A7A\u7684 *Config \u6307\u9488","err_name_in_archive_empty":"nameInArchive\u4E3A\u7A7A","err_needfile_empty":"needFile\u4E3A\u7A7A","err_network_error":"\u7F51\u7EDC\u9519\u8BEF\uFF0C\u8BF7\u91CD\u8BD5","err_no_valid_opf_path":"container.xml\u4E2D\u672A\u627E\u5230\u6709\u6548\u7684OPF\u8DEF\u5F84","err_number_not_found":"\u672A\u627E\u5230\u6570\u5B57","err_password_mismatch":"\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u8F93\u5165","err_page_index_invalid_number":"\u65E0\u6548\u7684 page_index\uFF1A\u5FC5\u987B\u662F\u6570\u5B57","err_page_index_out_of_range":"page_index \u8D85\u51FA\u8303\u56F4","err_page_index_required":"page_index \u4E0D\u80FD\u4E3A\u7A7A","err_rescan_store_failed":"\u626B\u63CF\u4E66\u5E93\u5931\u8D25","err_restart_web_server_failed":"\u91CD\u542F Web \u670D\u52A1\u5931\u8D25: %v","err_save_config_failed":"\u4FDD\u5B58\u914D\u7F6E\u5931\u8D25","err_scan_file_error":"\u626B\u63CF\u6587\u4EF6\u9519\u8BEF","err_server_shutdown_failed":"\u670D\u52A1\u5668\u5173\u95ED\u5931\u8D25","err_server_start_failed":"\u670D\u52A1\u5668\u542F\u52A8\u5931\u8D25","err_slice_not_supported":"\u6682\u4E0D\u652F\u6301\u6B64 slice \u7684\u8BBE\u7F6E(\u4EC5\u652F\u6301 []string)","err_store_bookmark_failed":"\u4FDD\u5B58\u4E66\u7B7E\u5931\u8D25","err_store_path_conflict":"\u4E66\u5E93\u8DEF\u5F84\u51B2\u7A81","err_store_path_is_parent_of_existing":"\u65B0\u4E66\u5E93\u8DEF\u5F84\u662F\u5DF2\u6709\u4E66\u5E93\u7684\u7236\u76EE\u5F55: %s \u662F %s \u7684\u7236\u76EE\u5F55","err_store_path_is_subdir_of_existing":"\u65B0\u4E66\u5E93\u8DEF\u5F84\u662F\u5DF2\u6709\u4E66\u5E93\u7684\u5B50\u76EE\u5F55: %s \u662F %s \u7684\u5B50\u76EE\u5F55","err_store_url_already_exists_error":"\u4E66\u5E93URL\u5DF2\u5B58\u5728: %s","err_storebookmark_cannot_find":"StoreBookMark\uFF1A\u65E0\u6CD5\u627E\u5230\u4E66\u7C4D\uFF0Cid=%s","err_storebookmark_unknown_type":"StoreBookMark\uFF1A\u672A\u77E5\u4E66\u7B7E\u7C7B\u578B","err_tailscale_http_server_error":"Tailscale HTTP\u670D\u52A1\u5668\u9519\u8BEF: %v","err_tailscale_netlistener_nil":"Tailscale netListener\u4E3A\u7A7A\uFF1B\u670D\u52A1\u5668\u5C06\u65E0\u6CD5\u542F\u52A8","err_unsupported_archive_format":"\u4E0D\u652F\u6301\u7684\u538B\u7F29\u683C\u5F0F\u6216\u5728\u538B\u7F29\u5305\u4E2D\u672A\u627E\u5230\u6587\u4EF6","err_update_config_failed":"\u66F4\u65B0\u914D\u7F6E\u5931\u8D25","err_update_login_settings_failed":"\u66F4\u65B0\u767B\u5F55\u8BBE\u7F6E\u5931\u8D25","exceeds_maximum_depth":"\u8D85\u8FC7\u6700\u5927\u641C\u7D22\u6DF1\u5EA6\uFF0CMaxDepth=","exclude_path":"\u6392\u9664\u8DEF\u5F84","exclude_path_description":"\u626B\u63CF\u4E66\u7C4D\u7684\u65F6\u5019\uFF0C\u9700\u8981\u6392\u9664\u7684\u6587\u4EF6\u6216\u6587\u4EF6\u5939\u7684\u540D\u5B57","file_uploaded_successfully":"\u6587\u4EF6\u6210\u529F\u4E0A\u4F20","first_media":"\u5DF2\u7ECF\u662F\u7B2C\u4E00\u4E2A\u4E86","found_config_file":"\u53D1\u73B0\u914D\u7F6E\u6587\u4EF6\uFF1A","frp_setting_save_completed":"\u6210\u529F\u4FDD\u5B58frpc\u8BBE\u7F6E\u3002","frpc_ini_error":"frpc ini\u521D\u59CB\u5316\u9519\u8BEF\u3002","funnel_login_check":"Funnel\u5BC6\u7801\u68C0\u67E5","funnel_login_check_description":"\u542F\u7528 Funnel \u516C\u7F51\u96A7\u9053\u524D\uFF0C\u8981\u6C42 Comigo \u767B\u5F55\u4FDD\u62A4\u5DF2\u7ECF\u53EF\u7528\u3002","funnel_login_check_enabled_but_no_password":"\u3010Funnel \u5BC6\u7801\u68C0\u67E5\u3011\u5DF2\u5F00\u542F\uFF0C\u4F46 Comigo \u767B\u5F55\u4FDD\u62A4\u5C1A\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u542F\u7528 Funnel \u96A7\u9053\u3002","funnel_not_set_hint":"\u542F\u7528Funnel\u516C\u7F51\u96A7\u9053\u3002\u9700\u8981\uFF1A","funnel_require_acl_1":"\u5728Tailscale\u63A7\u5236\u53F0ACL\u9762\u677F","funnel_require_acl_2":"\u7F16\u8F91ACL\u89C4\u5219\uFF0C\u542F\u7528Funnel\u6743\u9650","funnel_require_acl_3":"\uFF08\u70B9\u6B64\u4E0B\u8F7D\u793A\u4F8BJSON\uFF09\u3002","funnel_require_dns_1":"\u5728Tailscale\u63A7\u5236\u53F0DNS\u9762\u677F","funnel_require_dns_2":"\u5F00\u542FMagicDNS\u4E0EHTTPS\u529F\u80FD\u3002","funnel_require_password_1":"\u542F\u7528\u3010Funnel\u5BC6\u7801\u68C0\u67E5\u3011\u65F6\uFF0C\u9700\u8981\u8BBE\u7F6EComigo\u7BA1\u7406\u5458\u8D26\u6237\u4E0E\u5BC6\u7801\u624D\u80FD\u4F7F\u7528Funnel\u96A7\u9053","funnel_setup_done":"Funnel\u8BBE\u7F6E\u5B8C\u6BD5\uFF0C\u53EF\u5F00\u542F\u516C\u7F51\u96A7\u9053","funnel_setup_not_done":"Funnel\u516C\u7F51\u96A7\u9053\u9700\u8981\u8BBE\u7F6E","funnel_status":"Funnel\u72B6\u6001","funnel_tunnel_description":"Funnel\u96A7\u9053\uFF08\u516C\u7F51\u8BBF\u95EE\uFF09\u3002\u5982\u679C\u4F60\u4E0D\u60F3\u8981\u5BF9\u5916\u516C\u5F00\uFF0C\u5EFA\u8BAE\u8BBE\u7F6E\u5BC6\u7801\u4FDD\u62A4\u3002Funnel\u96A7\u9053\u53EA\u652F\u6301443, 8443, 10000\u7AEF\u53E3\u3002","funnel_tunnel_label":"Funnel\u96A7\u9053","get_ip_error":"\u83B7\u53D6IP\u51FA\u9519\uFF1A","grid_line":"\u7F51\u683C\u7EBF","grid_point":"\u7F51\u683C\u70B9","hint":"\u63D0\u793A","hint_first_page":"\u5F53\u524D\u662F\u7B2C\u4E00\u9875\uFF0C\u65E0\u6CD5\u5411\u524D\u7FFB\u9875","hint_last_page":"\u5F53\u524D\u662F\u6700\u540E\u4E00\u9875\uFF0C\u65E0\u6CD5\u5411\u540E\u7FFB\u9875","hint_page_num_out_of_range":"\u9875\u7801\u8D85\u51FA\u8303\u56F4","home_directory":"\u7528\u6237\u4E3B\u76EE\u5F55","host":"\u57DF\u540D","host_description":"\u81EA\u5B9A\u4E49\u4E8C\u7EF4\u7801\u663E\u793A\u7684\u4E3B\u673A\u540D\u3002\u9ED8\u8BA4\u4E3A\u7F51\u5361IP\u3002","host_system":"\u5BBF\u4E3B\u7CFB\u7EDF","how_many_books_update":"\u8DEF\u5F84 %v \u66F4\u65B0 %v \u672C\u4E66","scroll_reading":"\u5377\u8F74\u9605\u8BFB","flip_reading":"\u7FFB\u9875\u9605\u8BFB","switch_scroll_reading":"\u5207\u6362\u5377\u8F74\u9605\u8BFB","switch_flip_reading":"\u5207\u6362\u7FFB\u9875\u9605\u8BFB","scroll_load_mode":"\u5377\u8F74\u52A0\u8F7D:","scroll_load_mode_infinite":"\u65E0\u9650\u5377\u8F74","scroll_load_mode_lazy":"\u5EF6\u8FDF\u52A0\u8F7D","scroll_load_mode_paged":"\u5206\u9875\u52A0\u8F7D","scroll_page_limit":"\u9875\u6570\u4E0A\u9650:","init_database":"\u521D\u59CB\u5316\u6570\u636E\u5E93\uFF1A","ip_address":"IP\u5730\u5740","lang":"\u754C\u9762\u8BED\u8A00\u8BBE\u7F6E\uFF08auto\u3001zh\u3001en\u3001ja\uFF09\uFF0C\u9ED8\u8BA4\u4E3Aauto\uFF08\u81EA\u52A8\u68C0\u6D4B\uFF09","last_media":"\u5DF2\u7ECF\u662F\u6700\u540E\u4E00\u4E2A\u4E86","limit_width":"\u538B\u7F29\uFF08\u56FE\u7247\u5BBD\uFF09\uFF1A","loading":"\u52A0\u8F7D\u4E2D...","local_host":"\u81EA\u5B9A\u4E49\u57DF\u540D","local_reading":"\u672C\u673A\u9605\u8BFB\uFF1A","log_add_array_config_handler":"\u6DFB\u52A0\u6570\u7EC4\u914D\u7F6E\u5904\u7406: %s","log_add_book_error":"\u6DFB\u52A0\u4E66\u7C4D\u9519\u8BEF \u4E66\u7C4DID:%s %s","log_add_remote_store":"\u6DFB\u52A0\u8FDC\u7A0B\u4E66\u5E93: %s (\u534F\u8BAE: %s, \u4E3B\u673A: %s)","log_api_health_check_failed":"API\u5065\u5EB7\u68C0\u67E5\u5931\u8D25\uFF0C\u65E0\u6CD5\u6253\u5F00\u6D4F\u89C8\u5668: %v","log_api_healthy_ready":"Comigo API\u5DF2\u5C31\u7EEA\u5E76\u6B63\u5E38\u8FD0\u884C","log_args_index":"args[%d]: %s","log_auto_rescan_no_new_books_skip_reload_prompt":"\u81EA\u52A8\u4E66\u5E93\u626B\u63CF\u672A\u53D1\u73B0\u65B0\u589E\u4E66\u7C4D\uFF0C\u5DF2\u8DF3\u8FC7\u754C\u9762\u5237\u65B0\u63D0\u793A","log_auto_tls_enabled_for_domain":"\u81EA\u52A8TLS\u5DF2\u542F\u7528\uFF0C\u57DF\u540D: %s","log_book_data_already_exists":"\u4E66\u7C4D\u6570\u636E\u5DF2\u5B58\u5728: %s  %s","log_book_data_directory_not_exist":"\u4E66\u7C4D\u6570\u636E\u76EE\u5F55\u5C1A\u4E0D\u5B58\u5728: %s","log_book_file_not_exist_skip":"\u4E66\u7C4D\u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8DF3\u8FC7\u52A0\u8F7D: %s","log_book_version_minor_mismatch":"\u4E66\u7C4D %s \u6B21\u7248\u672C\u4E0D\u540C\uFF08\u7F13\u5B58: %s, \u5F53\u524D: %s\uFF09\uFF0C\u5C06\u8FC1\u79FB\u4E66\u7B7E\u540E\u91CD\u65B0\u626B\u63CF","log_book_version_mismatch_skip":"\u4E66\u7C4D %s \u6570\u636E\u7248\u672C\u4E0D\u53D7\u652F\u6301\uFF08\u7F13\u5B58: %s, \u6700\u5C0F\u652F\u6301: %s\uFF09\uFF0C\u4FDD\u7559\u9605\u8BFB\u5386\u53F2\u5E76\u91CD\u65B0\u626B\u63CF","log_bookmark_migrated":"\u4E66\u7C4D %s \u6210\u529F\u8FC1\u79FB\u4E86 %d \u4E2A\u4E66\u7B7E","log_bookmark_saved_for_migration":"\u4E66\u7C4D %s \u7684 %d \u4E2A\u4E66\u7B7E\u5DF2\u4FDD\u5B58\uFF0C\u7B49\u5F85\u8FC1\u79FB\u5230\u65B0\u6570\u636E","log_books_saved_to_database_successfully":"SaveBooksToDatabase: \u6210\u529F\u4FDD\u5B58 %d \u672C\u4E66\u7C4D\u5230\u6570\u636E\u5E93","log_cache_hit_memory":"\u4ECE\u5185\u5B58\u7F13\u5B58\u547D\u4E2D: %s","log_cannot_shorten_id":"\u65E0\u6CD5\u7F29\u77EDID: %s","log_cfg_host_enabled_plugin_list":"cfg.Host: %v , cfg.EnabledPluginList: %v","log_cfg_save_to":"\u914D\u7F6E\u4FDD\u5B58\u5230 %s","log_checking_book_files_exist":"\u6B63\u5728\u68C0\u67E5\u4E66\u7C4D\u6587\u4EF6\u662F\u5426\u5B58\u5728...","log_checking_cfg_sharename":"\u6B63\u5728\u68C0\u67E5\u914D\u7F6EShareName","log_checking_store_exist":"\u6B63\u5728\u68C0\u67E5\u4E66\u5E93\u662F\u5426\u5B58\u5728...","log_child_book_id_missing_in_cover_url":"\u5C01\u9762 URL \u4E2D\u7F3A\u5C11\u5B50\u4E66\u7C4D ID","log_cleared_temp_files":"\u5DF2\u6E05\u7406\u4E34\u65F6\u6587\u4EF6: %s","log_config_changed_restart_tailscale":"\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u6B63\u5728\u91CD\u542F Tailscale...","log_config_changed_restart_web":"\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u6B63\u5728\u91CD\u542F Web \u670D\u52A1...","log_config_changed_start_tailscale":"\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u6B63\u5728\u542F\u52A8 Tailscale...","log_config_changed_stop_tailscale":"\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u6B63\u5728\u505C\u6B62 Tailscale...","log_configured_store_urls":"\u5DF2\u914D\u7F6E\u7684\u4E66\u5E93URL: %v","log_content_type_not_found_in_cache":"\u7F13\u5B58\u4E2D\u672A\u627E\u5230ContentType\uFF0C\u952E: %+v","log_copied_url_to_clipboard":"\u5DF2\u590D\u5236URL\u5230\u526A\u8D34\u677F: %s","log_countpages_pdf_invalid_error":"CountPagesOfPDF: \u65E0\u6548\u7684PDF: %v \u9519\u8BEF: %v","log_created_new_book":"\u521B\u5EFA\u65B0\u4E66\u7C4D: %s","log_custom_tls_cert":"\u81EA\u5B9A\u4E49TLS\u8BC1\u4E66 CertFile: %s KeyFile: %s","log_database_initialized_successfully":"\u6570\u636E\u5E93\u521D\u59CB\u5316\u6210\u529F","log_sqlite_schema_rebuilt":"SQLite \u6570\u636E\u5E93\u7ED3\u6784\u4E0D\u517C\u5BB9\uFF0C\u65E7\u5E93\u5DF2\u5907\u4EFD\u81F3 %s\uFF0C\u6B63\u5728\u521B\u5EFA\u65B0\u5E93","log_delete_array_config_handler":"\u5220\u9664\u6570\u7EC4\u914D\u7F6E\u5904\u7406: %s","log_delete_book_cache_error":"DeleteBookCache \u9519\u8BEF: %s","log_delete_book_json_error":"DeleteBookJson \u9519\u8BEF: %s","log_delete_cover_cache_error":"DeleteCoverCache \u9519\u8BEF: %s","log_delete_store":"\u5220\u9664\u4E66\u5E93: %s","log_deleted_books_count":"\u5220\u9664\u4E86 %d \u672C\u4E66\u7C4D","log_disable_mutex_plugin_auto_flip":"\u7981\u7528\u4E92\u65A5\u63D2\u4EF6: auto_flip","log_disable_mutex_plugin_sketch_practice":"\u7981\u7528\u4E92\u65A5\u63D2\u4EF6: sketch_practice","log_download_file":"\u4E0B\u8F7D\u6587\u4EF6\uFF1A%s","log_epub_metadata_remote_not_supported":"EPUB \u5143\u6570\u636E\u63D0\u53D6\u6682\u4E0D\u652F\u6301\u8FDC\u7A0B\u6D41\u5F0F\u8BFB\u53D6","log_error_accessing_book_data_directory":"\u8BBF\u95EE\u4E66\u7C4D\u6570\u636E\u76EE\u5F55\u9519\u8BEF: %s","log_error_adding_book":"\u6DFB\u52A0\u4E66\u7C4D %s \u9519\u8BEF: %s","log_error_adding_book_to_store":"\u6DFB\u52A0\u4E66\u7C4D %s \u5230\u4E66\u5E93\u9519\u8BEF: %s","log_error_adding_subfolder":"\u6DFB\u52A0\u5B50\u6587\u4EF6\u5939\u9519\u8BEF: %s","log_error_clearing_temp_files":"\u6E05\u7406\u4E34\u65F6\u6587\u4EF6\u9519\u8BEF: %s","log_error_closing_zip_writer":"\u5173\u95ED zip \u5199\u5165\u5668\u9519\u8BEF: %s","log_error_creating_new_book_group":"\u521B\u5EFA\u65B0\u4E66\u7EC4\u9519\u8BEF: %s","log_error_creating_zip_entry":"\u521B\u5EFA zip \u6761\u76EE\u9519\u8BEF: %s, \u9519\u8BEF: %s","log_error_deleting_book":"\u5220\u9664\u4E66\u7C4D %s \u9519\u8BEF: %s","log_error_deleting_book_json_file":"\u5220\u9664\u4E66\u7C4D %s JSON\u6587\u4EF6\u9519\u8BEF: %s","log_error_deleting_corrupted_file":"\u5220\u9664\u635F\u574F\u7684\u6587\u4EF6 %s \u9519\u8BEF: %s","log_error_deleting_orphan_metadata":"\u5220\u9664\u5B64\u7ACB\u5143\u6570\u636E\u6587\u4EF6 %s \u9519\u8BEF: %s","log_error_deleting_version_mismatch_metadata":"\u5220\u9664\u7248\u672C\u4E0D\u5339\u914D\u7684\u5143\u6570\u636E\u6587\u4EF6 %s \u9519\u8BEF: %s","log_error_failed_save_to_directory":"\u9519\u8BEF: \u4FDD\u5B58\u5230 %s \u76EE\u5F55\u5931\u8D25","log_error_failed_to_delete_config":"\u9519\u8BEF: \u5220\u9664 %s \u76EE\u5F55\u4E2D\u7684\u914D\u7F6E\u5931\u8D25","log_error_find_config_in":"\u9519\u8BEF: \u5728 %s %s \u627E\u5230\u914D\u7F6E\u6587\u4EF6","log_error_getting_absolute_path":"\u83B7\u53D6\u7EDD\u5BF9\u8DEF\u5F84\u9519\u8BEF: %v","log_error_getting_book_group":"\u83B7\u53D6\u4E66\u7C4D\u7EC4\u9519\u8BEF: %s","log_error_initializing_main_folder":"\u521D\u59CB\u5316\u4E3B\u6587\u4EF6\u5939\u9519\u8BEF: %s","log_error_listing_books":"\u5217\u51FA\u4E66\u7C4D\u9519\u8BEF: %s","log_error_listing_books_from_database":"\u4ECE\u6570\u636E\u5E93\u5217\u51FA\u4E66\u7C4D\u9519\u8BEF: %s","log_found_parent_book_group":"\u627E\u5230\u7236\u7EA7\u4E66\u7EC4: child=%s group=%s","log_error_num_value":"\u9519\u8BEF\u6570\u503C: %s","log_error_opening_file":"\u6253\u5F00\u6587\u4EF6\u9519\u8BEF: %s, \u9519\u8BEF: %s","log_error_reading_book_data_directory":"\u8BFB\u53D6\u4E66\u7C4D\u6570\u636E\u76EE\u5F55\u9519\u8BEF: %s","log_error_reading_file":"\u8BFB\u53D6\u6587\u4EF6 %s \u9519\u8BEF: %s","log_error_saving_book":"\u4FDD\u5B58\u4E66\u7C4D %s \u9519\u8BEF: %s","log_error_saving_book_to_json":"\u4FDD\u5B58\u4E66\u7C4D %s \u5230JSON\u9519\u8BEF: %s","log_error_writing_file_to_zip":"\u5199\u5165\u6587\u4EF6\u5230 zip \u9519\u8BEF: %s, \u9519\u8BEF: %s","log_executable_name":"\u53EF\u6267\u884C\u6587\u4EF6\u540D: %s","log_failed_savebookstodatabase":"\u4FDD\u5B58\u4E66\u7C4D\u5230\u6570\u636E\u5E93\u5931\u8D25: %v","log_failed_to_access_path_in_archive":"\u8BBF\u95EE\u538B\u7F29\u5305\u4E2D\u7684\u8DEF\u5F84 %s \u5931\u8D25: %v","log_failed_to_add_store_url_from_args":"\u4ECE\u53C2\u6570\u6DFB\u52A0\u4E66\u5E93URL\u5931\u8D25: %s","log_failed_to_add_working_directory_to_store_urls":"\u5C06\u5DE5\u4F5C\u76EE\u5F55\u6DFB\u52A0\u5230\u4E66\u5E93URL\u5931\u8D25: %s","log_failed_to_clear_folder_context_menu":"\u6E05\u9664Windows\u6587\u4EF6\u5939\u53F3\u952E\u83DC\u5355\u5931\u8D25: %v","log_failed_to_copy_file_content":"\u590D\u5236\u6587\u4EF6\u5185\u5BB9\u5931\u8D25: %v","log_failed_to_copy_url":"\u590D\u5236URL\u5230\u526A\u8D34\u677F\u5931\u8D25: %v","log_failed_to_create_config_dir":"\u521B\u5EFA\u914D\u7F6E\u76EE\u5F55\u5931\u8D25: %s","log_failed_to_create_desktop_shortcut":"\u521B\u5EFA\u684C\u9762\u5FEB\u6377\u65B9\u5F0F\u5931\u8D25: %v","log_failed_to_create_directory":"\u521B\u5EFA\u76EE\u5F55\u5931\u8D25: %v","log_failed_to_create_epub_generator":"\u521B\u5EFA EPUB \u751F\u6210\u5668\u5931\u8D25: %s","log_failed_to_create_extract_path":"\u521B\u5EFA\u89E3\u538B\u8DEF\u5F84\u5931\u8D25: %v","log_failed_to_create_file":"\u521B\u5EFA\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_create_filesystem":"\u521B\u5EFA\u6587\u4EF6\u7CFB\u7EDF\u5931\u8D25: %v","log_failed_to_create_parent_directory":"\u521B\u5EFA\u7236\u76EE\u5F55\u5931\u8D25: %v","log_failed_to_create_tables":"\u521B\u5EFA\u8868\u5931\u8D25: %v","log_failed_to_create_temp_config_dir":"\u521B\u5EFA\u4E34\u65F6\u914D\u7F6E\u76EE\u5F55\u5931\u8D25: %s","log_failed_to_decode_image_config_epub":"\u89E3\u7801\u56FE\u7247\u914D\u7F6E\u5931\u8D25: %v\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u5C3A\u5BF8","log_failed_to_delete_bookmark":"\u5220\u9664\u4E66\u7B7E\u5931\u8D25: %v","log_failed_to_extract_file":"\u63D0\u53D6\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_extract_rar_file":"\u89E3\u538BRAR\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_extract_zip_file":"\u89E3\u538BZIP\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_generate_epub":"\u751F\u6210 EPUB \u5931\u8D25: %s","log_failed_to_get_absolute_path_scan":"\u83B7\u53D6\u7EDD\u5BF9\u8DEF\u5F84\u5931\u8D25: %s","log_failed_to_get_child_book":"\u83B7\u53D6\u5B50\u4E66\u7C4D\u5931\u8D25: %s","log_failed_to_get_config_dir":"\u83B7\u53D6\u914D\u7F6E\u76EE\u5F55\u5931\u8D25: %v","log_failed_to_get_container_xml":"\u83B7\u53D6container.xml\u5931\u8D25: %s","log_failed_to_get_file_info":"\u83B7\u53D6\u6587\u4EF6\u4FE1\u606F\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_get_file_info_in_archive":"\u83B7\u53D6\u538B\u7F29\u5305\u4E2D\u7684\u6587\u4EF6\u4FE1\u606F\u5931\u8D25: %v","log_failed_to_get_file_info_scan":"\u83B7\u53D6\u6587\u4EF6\u4FE1\u606F\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_get_free_port":"\u83B7\u53D6\u7A7A\u95F2\u7AEF\u53E3\u5931\u8D25: %v","log_failed_to_get_homedirectory":"\u83B7\u53D6\u4E3B\u76EE\u5F55\u5931\u8D25: %s","log_failed_to_get_image_epub":"\u83B7\u53D6\u56FE\u7247\u5931\u8D25 %s: %v","log_failed_to_get_image_list_from_epub":"\u4ECEEPUB\u83B7\u53D6\u56FE\u7247\u5217\u8868\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_get_metadata_from_epub":"\u4ECEEPUB\u83B7\u53D6\u5143\u6570\u636E\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_get_opf_file_path":"\u83B7\u53D6OPF\u6587\u4EF6\u8DEF\u5F84\u5931\u8D25: %s","log_failed_to_get_program_directory":"\u83B7\u53D6\u7A0B\u5E8F\u76EE\u5F55\u5931\u8D25: %v","log_failed_to_get_relative_path":"\u83B7\u53D6\u76F8\u5BF9\u8DEF\u5F84\u5931\u8D25: %s","log_failed_to_get_working_directory":"\u83B7\u53D6\u5DE5\u4F5C\u76EE\u5F55\u5931\u8D25: %s","log_failed_to_identify_archive_format":"\u8BC6\u522B\u538B\u7F29\u683C\u5F0F\u5931\u8D25: %v","log_failed_to_identify_file_format":"\u8BC6\u522B\u6587\u4EF6\u683C\u5F0F\u5931\u8D25: %v","log_failed_to_open_database":"\u6253\u5F00\u6570\u636E\u5E93\u5931\u8D25: %v","log_failed_to_open_directory":"\u6253\u5F00\u76EE\u5F55\u5931\u8D25: %v","log_failed_to_open_file":"\u6253\u5F00\u6587\u4EF6\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_open_file_get_single":"\u65E0\u6CD5\u6253\u5F00\u6587\u4EF6 %s: %v","log_failed_to_open_file_in_archive":"\u6253\u5F00\u538B\u7F29\u5305\u5185\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_open_file_unarchive":"\u6253\u5F00\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_parse_container_xml":"\u89E3\u6790container.xml\u5931\u8D25: %s","log_failed_to_parse_cover_url":"\u89E3\u6790\u5C01\u9762 URL \u5931\u8D25: %s","log_failed_to_parse_json":"\u89E3\u6790JSON\u5931\u8D25","log_failed_to_parse_opf_file":"\u89E3\u6790OPF\u6587\u4EF6\u5931\u8D25: %s","log_failed_to_ping_database":"Ping\u6570\u636E\u5E93\u5931\u8D25: %v","log_failed_to_read_directory":"\u8BFB\u53D6\u76EE\u5F55\u5931\u8D25: %s, \u9519\u8BEF: %v","log_failed_to_read_embedded_image":"\u8BFB\u53D6\u5185\u5D4C\u56FE\u7247\u5931\u8D25: %s","log_failed_to_read_file_content":"\u8BFB\u53D6\u6587\u4EF6\u5185\u5BB9\u5931\u8D25: %v","log_failed_to_read_file_from_cache":"\u4ECE\u7F13\u5B58\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25: %v","log_failed_to_read_icon_file":"\u8BFB\u53D6\u56FE\u6807\u6587\u4EF6\u5931\u8D25: %v\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u56FE\u6807","log_failed_to_read_image_epub":"\u8BFB\u53D6\u56FE\u7247\u5931\u8D25 %s: %v","log_failed_to_read_opf_file":"\u8BFB\u53D6OPF\u6587\u4EF6\u5931\u8D25: %s","log_failed_to_register_archive_handler":"\u6CE8\u518C\u538B\u7F29\u6587\u4EF6\u5904\u7406\u5668\u5931\u8D25: %v","log_failed_to_register_folder_context_menu":"\u6CE8\u518CWindows\u6587\u4EF6\u5939\u53F3\u952E\u83DC\u5355\u5931\u8D25: %v","log_failed_to_register_windows_context_menu":"\u6CE8\u518CWindows\u53F3\u952E\u83DC\u5355\u5931\u8D25: %v","log_failed_to_save_results_to_database":"\u4FDD\u5B58\u7ED3\u679C\u5230\u6570\u636E\u5E93\u5931\u8D25: %v","log_failed_to_scan_store_path":"\u626B\u63CF\u4E66\u5E93\u8DEF\u5F84\u5931\u8D25: %v","log_failed_to_set_field":"\u8BBE\u7F6E\u5B57\u6BB5 %s \u5931\u8D25: %v","log_failed_to_set_language":"\u8BBE\u7F6E\u8BED\u8A00\u5931\u8D25: %v","log_failed_to_store_bookmark":"\u5B58\u50A8\u4E66\u7B7E\u5931\u8D25: %s","log_failed_to_toggle_tailscale":"\u5207\u6362Tailscale\u72B6\u6001\u5931\u8D25: %v","log_failed_to_unmarshal_json":"\u53CD\u5E8F\u5217\u5316JSON\u5931\u8D25: %v","log_failed_to_unregister_archive_handler":"\u53D6\u6D88\u6CE8\u518C\u538B\u7F29\u6587\u4EF6\u5904\u7406\u5668\u5931\u8D25: %v","log_failed_to_unregister_windows_context_menu":"\u53D6\u6D88\u6CE8\u518CWindows\u53F3\u952E\u83DC\u5355\u5931\u8D25: %v","log_failed_to_update_local_config":"\u66F4\u65B0\u672C\u5730\u914D\u7F6E\u5931\u8D25: %v","log_failed_to_write_file_to_cache":"\u5199\u5165\u6587\u4EF6\u5230\u7F13\u5B58\u5931\u8D25: %v","log_file_close_error":"file.Close() \u9519\u8BEF: %s","log_file_not_found_skipping":"\u672A\u627E\u5230\u6587\u4EF6\uFF0C\u8DF3\u8FC7: %s","log_file_upload_success":"\u6587\u4EF6\u4E0A\u4F20\u6210\u529F: %s","log_flip_mode_book_id":"\u7FFB\u9875\u9605\u8BFB\u4E66\u7C4DID: %s","log_ftp_connecting":"\u6B63\u5728\u8FDE\u63A5 FTP \u670D\u52A1\u5668 %s (TLS: %v, \u8D85\u65F6: %v)","log_ftp_filesystem_connected":"FTP \u6587\u4EF6\u7CFB\u7EDF\u5DF2\u8FDE\u63A5: %s, \u57FA\u7840\u8DEF\u5F84: %s","log_get_book_error":"\u83B7\u53D6\u4E66\u7C4D\u9519\u8BEF: %v","log_get_bookmarks_for_book_error":"\u83B7\u53D6\u4E66\u7C4D %s \u7684\u4E66\u7B7E\u9519\u8BEF: %s","log_get_bookshelf_error":"\u83B7\u53D6\u4E66\u67B6\u9519\u8BEF: %v","log_get_child_books_count":"\u83B7\u53D6\u4E66\u7C4DID %v \u7684 %v \u672C\u5B50\u4E66\u7C4D","log_get_child_books_for_bookid":"\u83B7\u53D6\u4E66\u7C4DID %s \u7684\u5B50\u4E66\u7C4D","log_get_config_dir_error":"GetConfigDir \u9519\u8BEF: %s","log_get_file_error":"\u83B7\u53D6\u6587\u4EF6\u9519\u8BEF: %s","log_get_file_info_failed":"\u83B7\u53D6\u6587\u4EF6\u4FE1\u606F\u5931\u8D25: %v","log_get_generated_image_params":"GetGeneratedImage: height=%s, width=%s, text=%s, font_size=%s","log_get_media_files_for_book_error":"\u83B7\u53D6\u4E66\u7C4D %s \u7684\u5A92\u4F53\u6587\u4EF6\u9519\u8BEF: %s","log_getbook_error_common":"GetBook\u9519\u8BEF: %s","log_getbook_error_scroll":"GetBook: %v","log_getimagefrompdf_imgdata_nil":"GetImageFromPDF: imgData\u4E3A\u7A7A","log_getimagefrompdf_time":"GetImageFromPDF: %v","log_getpicturedata_error":"GetPictureData\u9519\u8BEF: %s","log_html_tokenizer_error":"HTML\u5206\u8BCD\u5668\u9519\u8BEF: %v","log_invalid_port_number":"\u65E0\u6548\u7684\u7AEF\u53E3\u53F7\u3002\u4F7F\u7528\u9ED8\u8BA4\u7AEF\u53E3: %d","log_language_changed_to_chinese":"\u8BED\u8A00\u5DF2\u5207\u6362\u4E3A\u4E2D\u6587","log_language_changed_to_english":"\u8BED\u8A00\u5DF2\u5207\u6362\u4E3A\u82F1\u6587","log_language_changed_to_japanese":"\u8BED\u8A00\u5DF2\u5207\u6362\u4E3A\u65E5\u6587","log_load_custom_plugin_failed":"\u52A0\u8F7D\u81EA\u5B9A\u4E49\u63D2\u4EF6\u5931\u8D25: %v","log_loadbooks_error":"LoadBooks\u9519\u8BEF %s","log_loaded_books_so_far":"\u5DF2\u52A0\u8F7D %d \u672C\u4E66\u7C4D\uFF0C\u8DEF\u5F84: %s","log_loading_books_from":"\u6B63\u5728\u4ECE %s \u52A0\u8F7D\u4E66\u7C4D","log_local_book_existence_check_failed":"\u68C0\u67E5\u672C\u5730\u4E66\u7C4D\u5B58\u5728\u6027\u5931\u8D25: %s, \u9519\u8BEF: %v","log_login_failed":"\u767B\u5F55\u5931\u8D25\uFF0C\u7528\u6237\u540D: %s","log_no_changes_skipped_rescan":"\u914D\u7F6E\u65E0\u53D8\u5316\uFF0C\u8DF3\u8FC7\u91CD\u65B0\u626B\u63CF\u76EE\u5F55","log_non_utf8_zip_error":"NonUTF-8 ZIP: %s, \u9519\u8BEF: %s","log_open_database_error":"OpenDatabase\u9519\u8BEF: %s","log_opening_browser":"\u6B63\u5728\u6253\u5F00\u6D4F\u89C8\u5668: %s","log_opening_comigo_project_page":"\u6B63\u5728\u6253\u5F00Comigo\u9879\u76EE\u9875\u9762: https://github.com/yumenaka/comigo","log_path_error":"\u8DEF\u5F84\u9519\u8BEF","log_plugin_custom_loaded_count":"\u6210\u529F\u52A0\u8F7D %d \u4E2A\u81EA\u5B9A\u4E49\u63D2\u4EF6","log_plugin_dir_not_exist":"\u63D2\u4EF6\u76EE\u5F55\u4E0D\u5B58\u5728: %s","log_plugin_dir_not_exist_skip_load":"\u63D2\u4EF6\u76EE\u5F55\u4E0D\u5B58\u5728: %s\uFF0C\u8DF3\u8FC7\u81EA\u5B9A\u4E49\u63D2\u4EF6\u52A0\u8F7D","log_plugin_disabled":"\u7981\u7528\u63D2\u4EF6: %s","log_plugin_enabled":"\u542F\u7528\u63D2\u4EF6: %s","log_plugin_loaded_for_book":"\u52A0\u8F7D\u4E66\u7C4D %s \u7684 %s \u63D2\u4EF6: %d \u4E2A","log_plugin_loaded_item":"  - [%s] %s (%s)","log_plugin_read_book_file_failed":"\u8BFB\u53D6\u4E66\u7C4D\u63D2\u4EF6\u6587\u4EF6\u5931\u8D25 %s: %v","log_plugin_read_file_failed":"\u8BFB\u53D6\u63D2\u4EF6\u6587\u4EF6\u5931\u8D25 %s: %v","log_plugin_scope_load_error":"\u52A0\u8F7D %s \u8303\u56F4\u63D2\u4EF6\u65F6\u51FA\u9519: %v","log_plugin_system_disabled_skip_scan":"\u63D2\u4EF6\u7CFB\u7EDF\u672A\u542F\u7528\uFF0C\u8DF3\u8FC7\u81EA\u5B9A\u4E49\u63D2\u4EF6\u626B\u63CF","log_processing_file":"\u5904\u7406\u6587\u4EF6: %s (\u8DEF\u5F84: %s)","log_program_directory":"\u7A0B\u5E8F\u76EE\u5F55: %s","log_rar_file_extracted":"RAR\u6587\u4EF6\u89E3\u538B\u5B8C\u6210\uFF1A%s \u89E3\u538B\u5230\uFF1A%s","log_received_json_data":"\u6536\u5230\u914D\u7F6E JSON \u66F4\u65B0\u8BF7\u6C42","log_received_rescan_message":"\u6536\u5230\u91CD\u65B0\u626B\u63CF\u6D88\u606F\uFF1A%s","log_remote_book_existence_check_failed":"\u68C0\u67E5\u8FDC\u7A0B\u4E66\u7C4D\u5B58\u5728\u6027\u5931\u8D25: %s, \u9519\u8BEF: %v","log_remote_book_existence_check_failed_detail":"\u8FDC\u7A0B\u4E66\u7C4D\u5B58\u5728\u6027\u68C0\u67E5\u5931\u8D25 - BookID: %s, RemoteURL: %s, BookPath: %s, \u9519\u8BEF: %v","log_remote_file_download_to_cache":"\u4E0B\u8F7D\u8FDC\u7A0B\u6587\u4EF6\u5230\u7F13\u5B58: %s -> %s","log_remote_file_open_failed":"\u65E0\u6CD5\u6253\u5F00\u8FDC\u7A0B\u6587\u4EF6: %s, \u9519\u8BEF: %v","log_remote_file_stat_failed":"\u65E0\u6CD5\u83B7\u53D6\u8FDC\u7A0B\u6587\u4EF6\u4FE1\u606F: %s, \u9519\u8BEF: %v","log_remote_comigo_waiting":"\u7B49\u5F85\u8FDC\u7A0B Comigo \u54CD\u5E94: %s %s (%s)\uFF0C\u5DF2\u7B49\u5F85 %v / \u8D85\u65F6 %v","log_remote_pdf_download_on_demand":"\u6309\u9700\u4E0B\u8F7D\u8FDC\u7A0B PDF: %s","log_remote_store_check_book_existence_failed":"\u65E0\u6CD5\u8FDE\u63A5\u8FDC\u7A0B\u4E66\u5E93\u68C0\u67E5\u4E66\u7C4D\u5B58\u5728\u6027: %s, \u9519\u8BEF: %v","log_remote_store_connect_failed":"\u65E0\u6CD5\u8FDE\u63A5\u8FDC\u7A0B\u4E66\u5E93: %s, \u9519\u8BEF: %v","log_requesting_quit_from_systray":"\u4ECE\u7CFB\u7EDF\u6258\u76D8\u8BF7\u6C42\u9000\u51FA","log_rescan_store":"\u91CD\u65B0\u626B\u63CF\u4E66\u5E93: %s","log_rescan_store_completed_new_books":"\u4E66\u5E93\u626B\u63CF\u5B8C\u6210\uFF0C\u65B0\u589E %d \u672C\u4E66\uFF0C\u51CF\u5C11 %d \u672C\u4E66","log_s3_connecting":"\u6B63\u5728\u8FDE\u63A5 S3 \u670D\u52A1 %s (\u5B58\u50A8\u6876: %s, \u524D\u7F00: %s)","log_s3_filesystem_connected":"S3 \u6587\u4EF6\u7CFB\u7EDF\u5DF2\u8FDE\u63A5: %s, \u57FA\u7840\u8DEF\u5F84: %s","log_save_cover_to_local_error":"SaveCoverToLocal \u9519\u8BEF: %s","log_save_file_to_cache_error":"SaveFileToCache \u9519\u8BEF: %s","log_savebooks_error":"SaveBooks\u9519\u8BEF %s","log_saved_bookmarks_for_book":"\u5DF2\u4FDD\u5B58 %d \u4E2A\u4E66\u7B7E\uFF08\u4E66\u7C4D\uFF1A%s\uFF09","log_saved_media_files_for_book":"\u5DF2\u4FDD\u5B58 %d \u4E2A\u5A92\u4F53\u6587\u4EF6\uFF08\u4E66\u7C4D\uFF1A%s\uFF09","log_saving_books_meta_data_to":"\u6B63\u5728\u4FDD\u5B58\u4E66\u7C4DMetadata\u5230 %s","log_scan_remote_store_start":"\u5F00\u59CB\u626B\u63CF\u8FDC\u7A0B\u4E66\u5E93: %s","log_scan_remote_comigo_progress":"\u626B\u63CF\u8FDC\u7A0B Comigo \u8FDB\u5EA6: %s\uFF0C\u5DF2\u83B7\u53D6 %d \u672C\uFF0C\u5F85\u4FDD\u5B58 %d \u672C\uFF0C\u9636\u6BB5: %s\uFF0C\u8017\u65F6 %v","log_scan_start_hint_remote":"\u5F00\u59CB\u626B\u63CF\uFF1A%s (\u8FDC\u7A0B\u8DEF\u5F84: %s)","log_scan_subdirectory_error":"\u626B\u63CF\u5B50\u76EE\u5F55\u51FA\u9519: %v","log_scan_failure_cache_load_failed":"\u52A0\u8F7D\u626B\u63CF\u5931\u8D25\u7F13\u5B58\u5931\u8D25: %v","log_scan_failure_cache_recorded":"\u5DF2\u8BB0\u5F55\u538B\u7F29\u6587\u4EF6\u626B\u63CF\u5931\u8D25: %s, \u9519\u8BEF: %v","log_scan_failure_cache_retry":"\u538B\u7F29\u6587\u4EF6\u626B\u63CF\u5931\u8D25\u7F13\u5B58\u5DF2\u5931\u6548\uFF0C\u91CD\u65B0\u5C1D\u8BD5: %s","log_scan_failure_cache_save_failed":"\u4FDD\u5B58\u626B\u63CF\u5931\u8D25\u7F13\u5B58\u5931\u8D25: %v","log_scan_failure_cache_skip":"\u8DF3\u8FC7\u4E0A\u6B21\u626B\u63CF\u5931\u8D25\u7684\u538B\u7F29\u6587\u4EF6: %s, \u4E0A\u6B21\u9519\u8BEF: %s","log_scheduler_create_scheduler_failed":"\u521B\u5EFA\u8C03\u5EA6\u5668\u5931\u8D25: %v","log_scheduler_create_task_failed":"\u521B\u5EFA\u5B9A\u65F6\u4EFB\u52A1\u5931\u8D25: %v","log_scheduler_stop_old_task_failed":"\u505C\u6B62\u65E7\u5B9A\u65F6\u4EFB\u52A1\u5931\u8D25: %v","log_scheduler_stop_task_failed":"\u505C\u6B62\u5B9A\u65F6\u4EFB\u52A1\u5931\u8D25: %v","log_scheduler_task_execution_completed":"\u5B9A\u65F6\u626B\u63CF\u4EFB\u52A1\u6267\u884C\u5B8C\u6210","log_scheduler_task_execution_failed":"\u5B9A\u65F6\u626B\u63CF\u4EFB\u52A1\u6267\u884C\u5931\u8D25: %v","log_scheduler_task_started":"\u5B9A\u65F6\u626B\u63CF\u4EFB\u52A1\u5DF2\u542F\u52A8\uFF0C\u95F4\u9694: %d \u5206\u949F","log_scheduler_task_still_running_skip":"\u4E0A\u4E00\u4E2A\u626B\u63CF\u4EFB\u52A1\u4ECD\u5728\u6267\u884C\u4E2D\uFF0C\u8DF3\u8FC7\u672C\u6B21\u626B\u63CF","log_scheduler_task_stopped":"\u5B9A\u65F6\u626B\u63CF\u4EFB\u52A1\u5DF2\u505C\u6B62","log_server_action":"\u670D\u52A1\u5668\u64CD\u4F5C: %v","log_server_action_string":"\u670D\u52A1\u5668\u64CD\u4F5C: %s","log_server_not_ready_within_timeout":"\u670D\u52A1\u5668\u5728 %v \u5185\u672A\u5C31\u7EEA\uFF0C\u7EE7\u7EED\u6267\u884C","log_server_shutdown_successfully":"\u670D\u52A1\u5668\u5DF2\u6210\u529F\u5173\u95ED\uFF0C\u6B63\u5728\u542F\u52A8\u670D\u52A1\u5668...\u7AEF\u53E3 %d ...","log_sftp_filesystem_connected":"SFTP \u6587\u4EF6\u7CFB\u7EDF\u5DF2\u8FDE\u63A5: %s, \u57FA\u7840\u8DEF\u5F84: %s","log_skip_scan_path":"\u8DF3\u8FC7\u626B\u63CF: %s","log_skip_to_scan_directory":"\u8DF3\u8FC7\u76EE\u5F55: %s, %v","log_skip_to_scan_root_directory":"\u8DF3\u8FC7\u626B\u63CF\u6839\u76EE\u5F55: %s, %v","log_skip_unsupported_file_type":"\u8DF3\u8FC7\u4E0D\u652F\u6301\u7684\u6587\u4EF6\u7C7B\u578B: %s","log_skipping_directory":"\u8DF3\u8FC7\u76EE\u5F55 %s","log_skipping_non_json_file":"\u8DF3\u8FC7\u975EJSON\u6587\u4EF6 %s","log_smb_connecting":"\u6B63\u5728\u8FDE\u63A5 SMB \u670D\u52A1\u5668 %s (\u8D85\u65F6: %d\u79D2, \u7528\u6237: %s, \u5171\u4EAB: %s)","log_smb_filesystem_connected":"SMB \u6587\u4EF6\u7CFB\u7EDF\u5DF2\u8FDE\u63A5: %s, \u57FA\u7840\u8DEF\u5F84: %s","log_smb_mount_share":"\u6B63\u5728\u6302\u8F7D SMB \u5171\u4EAB: %s","log_starting_server_on_port":"\u6B63\u5728\u542F\u52A8\u670D\u52A1\u5668...\u7AEF\u53E3 %d ...","log_starting_tailscale_http_server":"\u6B63\u5728\u542F\u52A8Tailscale HTTP\u670D\u52A1\u5668 %s:%d","log_store_url_already_exists":"\u4E66\u5E93URL\u5DF2\u5B58\u5728: %s","log_string_already_exists":"\u5B57\u7B26\u4E32 \'%s\' \u5DF2\u5B58\u5728","log_successfully_loaded_books":"\u6210\u529F\u52A0\u8F7D %d \u672C\u4E66\u7C4D(%s)","log_successfully_saved_books_metadata":"\u6210\u529F\u4FDD\u5B58 %d \u672C\u4E66\u7C4DMetadata\u5230 %s","log_syncpage_message_to_flipmode":"SyncPage\u6D88\u606F\u53D1\u9001\u5230\u7FFB\u9875\u9605\u8BFB: %v %v","log_syncpage_message_to_scrollmode":"SyncPage\u6D88\u606F\u53D1\u9001\u5230ScrollMode: %v %v","log_tailscale_config_changed_restart":"Tailscale\u914D\u7F6E\u5DF2\u66F4\u6539\uFF0C\u5C06\u91CD\u542FTailscale\u670D\u52A1\u5668","log_tailscale_disabled_skip_qrcode":"Tailscale\u5DF2\u7981\u7528\uFF0C\u8DF3\u8FC7\u663E\u793A\u4E8C\u7EF4\u7801\u529F\u80FD","log_tailscale_not_yet_fqdn":"Tailscale FQDN\u5C1A\u672A\u5C31\u7EEA","log_tailscale_server_initialized":"Tailscale\u670D\u52A1\u5668\u5DF2\u6210\u529F\u521D\u59CB\u5316 %s:%d","log_tailscale_server_stopped_successfully":"Tailscale\u670D\u52A1\u5668\u5DF2\u6210\u529F\u505C\u6B62","log_tailscale_status_check_exceeded":"Tailscale\u72B6\u6001\u68C0\u67E5\u6B21\u6570\u8D85\u9650\uFF0C\u505C\u6B62\u8FDB\u4E00\u6B65\u68C0\u67E5","log_tailscale_status_not_available":"Tailscale\u72B6\u6001\u5C1A\u4E0D\u53EF\u7528: %v","log_time_elapsed":"\u8017\u65F6: %v","log_timeout_create_filesystem":"\u64CD\u4F5C\u8D85\u65F6\uFF1A\u521B\u5EFA\u6587\u4EF6\u7CFB\u7EDF\u82B1\u8D39\u4E86\u8D85\u8FC730\u79D2","log_timeout_extract_file":"\u64CD\u4F5C\u8D85\u65F6\uFF1A\u63D0\u53D6\u6587\u4EF6\u82B1\u8D39\u4E86\u8D85\u8FC730\u79D2","log_timeout_identify_archive_format":"\u64CD\u4F5C\u8D85\u65F6\uFF1A\u8BC6\u522B\u538B\u7F29\u683C\u5F0F\u82B1\u8D39\u4E86\u8D85\u8FC730\u79D2","log_timeout_open_file_in_archive":"\u64CD\u4F5C\u8D85\u65F6\uFF1A\u6253\u5F00\u538B\u7F29\u5305\u5185\u6587\u4EF6\u82B1\u8D39\u4E86\u8D85\u8FC730\u79D2","log_timeout_read_file_content":"\u64CD\u4F5C\u8D85\u65F6\uFF1A\u8BFB\u53D6\u6587\u4EF6\u5185\u5BB9\u82B1\u8D39\u4E86\u8D85\u8FC730\u79D2","log_to_file":"\u8BB0\u5F55\u65E5\u5FD7\u5230\u6587\u4EF6","log_to_file_description":"\u662F\u5426\u4FDD\u5B58\u7A0B\u5E8FLog\u5230\u672C\u5730\u6587\u4EF6\u3002\u9ED8\u8BA4\u4E0D\u4FDD\u5B58\u3002","log_toml_marshal_error":"toml.Marshal \u9519\u8BEF","log_try_delete_cfg_in":"\u5C1D\u8BD5\u5220\u9664 %s \u4E2D\u7684\u914D\u7F6E","log_unknown_config_key":"\u672A\u77E5\u914D\u7F6E\u952E: %s","log_update_config":"\u66F4\u65B0\u914D\u7F6E: %s","log_update_user_info_current_password":"\u66F4\u65B0\u7528\u6237\u4FE1\u606F: \u5F53\u524D\u5BC6\u7801=%s","log_update_user_info_password":"\u66F4\u65B0\u7528\u6237\u4FE1\u606F: \u5BC6\u7801=%s","log_update_user_info_reenter_password":"\u66F4\u65B0\u7528\u6237\u4FE1\u606F: \u518D\u6B21\u8F93\u5165\u5BC6\u7801\u786E\u8BA4=%s","log_update_user_info_username":"\u66F4\u65B0\u7528\u6237\u4FE1\u606F: \u7528\u6237\u540D=%s","log_updated_bookmarks_for_book_id":"\u66F4\u65B0\u4E66\u7C4DID %s \u7684\u4E66\u7B7E: %s","log_updated_existing_book":"\u66F4\u65B0\u73B0\u6709\u4E66\u7C4D: %s %s","log_upload_file_count":"\u4E0A\u4F20\u6587\u4EF6\u6570\u91CF: %d","log_upload_invalid_store_path":"\u65E0\u6548\u7684\u4E66\u5E93\u8DEF\u5F84: %s","log_upload_no_store_selected":"\u672A\u9009\u62E9\u4E0A\u4F20\u76EE\u6807\u4E66\u5E93","log_upload_store_path_not_exist":"\u4E66\u5E93\u8DEF\u5F84\u4E0D\u5B58\u5728: %s","log_username_or_password_empty":"\u7528\u6237\u540D\u6216\u5BC6\u7801\u4E3A\u7A7A\u3002\u4F7F\u7528\u9ED8\u8BA4JWT\u7B7E\u540D\u5BC6\u94A5\u3002","log_using_cached_file":"\u4F7F\u7528\u7F13\u5B58\u6587\u4EF6: %s","log_using_port":"\u4F7F\u7528\u7AEF\u53E3: %d","log_waiting_for_api_health":"\u7B49\u5F85API\u5065\u5EB7\u68C0\u67E5\u7AEF\u70B9...","log_warning_corrupted_json_file":"\u8B66\u544A: JSON\u6587\u4EF6 %s \u5DF2\u635F\u574F\uFF0C\u8DF3\u8FC7: %s","log_warning_failed_to_get_executable_path":"\u8B66\u544A: \u83B7\u53D6\u53EF\u6267\u884C\u6587\u4EF6\u8DEF\u5F84\u5931\u8D25: %v","log_warning_failed_to_get_homedir":"\u8B66\u544A: \u83B7\u53D6\u4E3B\u76EE\u5F55\u5931\u8D25: %v","log_webdav_download_range":"\u4E0B\u8F7D\u7247\u6BB5: %s [%d-%d]","log_webdav_filesystem_connected":"WebDAV \u6587\u4EF6\u7CFB\u7EDF\u5DF2\u8FDE\u63A5: %s, \u57FA\u7840\u8DEF\u5F84: %s","log_websocket_server_received":"websocket\u670D\u52A1\u5668\u6536\u5230: %v","log_working_directory":"\u5DE5\u4F5C\u76EE\u5F55: %s","log_zip_file_extracted":"ZIP\u6587\u4EF6\u89E3\u538B\u5B8C\u6210\uFF1A%s \u89E3\u538B\u5230\uFF1A%s","logging_in":"\u767B\u5F55\u4E2D...","login":"\u767B\u5F55","login_error_teapot":"\u670D\u52A1\u5668\u5F53\u524D\u4E0D\u9700\u8981\u8BA4\u8BC1\u3002","login_homepage":"\u524D\u5F80\u9996\u9875","close":"\u5173\u95ED","qrcode":"\u4E8C\u7EF4\u7801","login_failed":"\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7528\u6237\u540D\u548C\u5BC6\u7801","login_forgot_password_hint":"\u5FD8\u8BB0\u5BC6\u7801\uFF1F\u8BF7\u8054\u7CFB\u7CFB\u7EDF\u7BA1\u7406\u5458","login_subtitle":"\u8BF7\u8F93\u5165\u60A8\u7684\u8D26\u53F7\u548C\u5BC6\u7801","login_title":"%s \u4E0A\u7684 Comigo","logout":"\u9000\u51FA\u767B\u5F55","long_description":"comigo\uFF0C\u7B80\u5355\u7684\u6F2B\u753B\u9605\u8BFB\u5668\u3002","loop_playlist":"\u5FAA\u73AF\u64AD\u653E\u5217\u8868","manga_mode":"\u65E5\u6F2B\uFF08\u53F3\u5F00\u672C\uFF09","manual_bookmark":"\u624B\u52A8\u4E66\u7B7E","margin_bottom_on_scroll_mode":"\u9875\u9762\u95F4\u8DDD:","max_depth":"\u6700\u5927\u641C\u7D22\u6DF1\u5EA6","max_scan_depth":"\u6700\u5927\u626B\u63CF\u6DF1\u5EA6","max_scan_depth_description":"\u76F8\u5BF9\u4E66\u5E93\u6839\u76EE\u5F55\u7684\u6700\u5927\u626B\u63CF\u6DF1\u5EA6\uFF1B-1 \u8868\u793A\u4E0D\u9650\u6DF1\u5EA6\u3002","min_image_num":"\u6700\u5C0F\u56FE\u7247\u6570","min_image_num_description":"\u538B\u7F29\u5305\u6216\u6587\u4EF6\u5939\u5185\u81F3\u5C11\u6709\u51E0\u5F20\u56FE\u7247\uFF0C\u624D\u7B97\u4F5C\u4E66\u7C4D\u3002","min_media_num":"\u76EE\u5F55\u6216\u538B\u7F29\u5305\u88AB\u8BA4\u5B9A\u4E3A\u4E66\u7C4D\u6240\u9700\u7684\u6700\u5C11\u5A92\u4F53\u6570\u91CF","mosaic":"\u9A6C\u8D5B\u514B","msg_login_settings_updated":"\u767B\u5F55\u8BBE\u5B9A\u4FEE\u6539\u6210\u529F\u3002","next":"\u4E0B\u4E00\u66F2","next_book":"\u4E0B\u4E00\u672C","no_available_stores":"\u6CA1\u6709\u53EF\u7528\u7684\u4E66\u5E93\uFF0C\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u6DFB\u52A0\u4E66\u5E93\u8DEF\u5F84","no_books_library_path_notice":"\u672A\u68C0\u6D4B\u5230\u53EF\u9605\u8BFB\u7684\u4E66\u7C4D\uFF0C\u8BF7\u5148\u914D\u7F6E\u4E66\u5E93\u8DEF\u5F84\u3002\u4E66\u5E93\u626B\u63CF\u5B8C\u6210\u540E\uFF0C\u9875\u9762\u4F1A\u81EA\u52A8\u5237\u65B0\u3002","no_config_file_to_delete_in_path":"\u5F53\u524D\u9009\u62E9\u7684\u8DEF\u5F84\u4E0B\uFF0C\u6CA1\u6709\u53EF\u5220\u9664\u7684\u914D\u7F6E\u6587\u4EF6","no_pages_in_pdf":"PDF\u4E2D\u65E0\u9875\u9762","no_pattern":"\u7EAF\u8272","no_reading_history":"\u6682\u65E0\u9605\u8BFB\u5386\u53F2","no_tui":"\u4E0D\u542F\u52A8 TUI \u6A21\u5F0F\uFF0C\u76F4\u63A5\u6309\u666E\u901A\u670D\u52A1\u6A21\u5F0F\u8FD0\u884C","temp_reader_mode":"\u4E0D\u8BFB\u5199\u914D\u7F6E\uFF1B\u7EAF\u73B0\u5B58\u6587\u4EF6\u53C2\u6570\u4E14\u672A\u6307\u5B9A --config \u65F6\u81EA\u52A8\u542F\u7528\uFF0C\u4ECD\u53EF\u4FDD\u5B58\u4E66\u7C4D\u7D22\u5F15","not_a_valid_zip_file":"\u4E0D\u662F\u5408\u6CD5\u7684zip\u6587\u4EF6\uFF1A","not_connected":"\u672A\u8FDE\u63A5","not_support_fullscreen":"\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u5168\u5C4F\u663E\u793A","ok":"\u786E\u5B9A","open_browser":"\u542F\u52A8\u65F6\u540C\u65F6\u6253\u5F00\u6D4F\u89C8\u5668\uFF08windows=true\uFF09","open_browser_description":"\u626B\u63CF\u5B8C\u6210\u540E\uFF0C\u662F\u5426\u540C\u65F6\u6253\u5F00\u6D4F\u89C8\u5668\u3002windows\u9ED8\u8BA4true\uFF0C\u5176\u4ED6\u5E73\u53F0\u9ED8\u8BA4false\u3002","open_browser_error":"\u6253\u5F00\u6D4F\u89C8\u5668\u5931\u8D25\u3002","open_browser_label":"\u6253\u5F00\u6D4F\u89C8\u5668","open_in_new_tab":"\u65B0\u6807\u7B7E\u9875\u6253\u5F00","other_information":"\u5176\u4ED6\u4FE1\u606F","other_settings":"\u5176\u4ED6\u8BBE\u7F6E","page":"\u9875","password":"\u5BC6\u7801","password_login_always_enabled":"\u8D26\u53F7\u5BC6\u7801\u767B\u5F55","password_login_always_enabled_description":"\u8BBE\u7F6E\u7528\u6237\u540D\u548C\u5BC6\u7801\u540E\uFF0C\u5C06\u81EA\u52A8\u542F\u7528\u9875\u9762\u4E0E API \u7684\u767B\u5F55\u4FDD\u62A4\u3002","passwords_not_match":"\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4","path_not_exist":"\u8DEF\u5F84\u4E0D\u5B58\u5728","pause":"\u6682\u505C","play":"\u64AD\u653E","play_failed":"\u64AD\u653E\u5931\u8D25","player_autoplay_help":"\u81EA\u52A8\u4E0B\u4E00\u66F2\u4E0E\u5FAA\u73AF\u64AD\u653E\u529F\u80FD\uFF0C\u9700\u8981\u6D4F\u89C8\u5668\u5F00\u542F\u5A92\u4F53\u64AD\u653E\u6743\u9650\u3002\u5728\u79FB\u52A8\u8BBE\u5907\u4E0A\u4E5F\u53EF\u80FD\u56E0\u7701\u7535/\u540E\u53F0\u9650\u5236\u800C\u5931\u6548\u3002","playlist":"\u64AD\u653E\u5217\u8868","please_delete_other_config_first":"\u8BF7\u5148\u5220\u9664\u5176\u4ED6\u4F4D\u7F6E\u7684\u914D\u7F6E\u6587\u4EF6","plugin_enable":"\u542F\u7528\u63D2\u4EF6","plugin_name_auto_flip":"\u81EA\u52A8\u7FFB\u9875\u63D2\u4EF6","plugin_name_auto_scroll":"\u81EA\u52A8\u6EDA\u52A8\u63D2\u4EF6","plugin_name_clock":"\u65F6\u949F\u63D2\u4EF6","plugin_name_comigo_xyz":"Comigo.xyz\u63D2\u4EF6","plugin_name_sample":"\u793A\u4F8B\u63D2\u4EF6","plugin_name_sketch_practice":"\u901F\u5199\u7EC3\u4E60\u63D2\u4EF6","plugins_config":"\u63D2\u4EF6\u7CFB\u7EDF","port":"\u670D\u52A1\u7AEF\u53E3","port_busy":"%v \u7AEF\u53E3\u88AB\u5360\u7528\uFF0C\u5C1D\u8BD5\u4F7F\u7528\u968F\u673A\u7AEF\u53E3","port_change_hint":"\u7AEF\u53E3\u5DF2\u66F4\u6539\uFF0C\u5373\u5C06\u8DF3\u8F6C\u5230\u65B0\u7AEF\u53E3\u3002","port_description":"\u7F51\u9875\u670D\u52A1\u7AEF\u53E3","port443_busy_disable_auto_tls":"443 \u7AEF\u53E3\u5DF2\u88AB\u5360\u7528\uFF0C\u5DF2\u7981\u7528\u81EA\u52A8 TLS\u3002","portable_binary_scope":"\u6B64\u4E8C\u8FDB\u5236\u6587\u4EF6\u6709\u6548\uFF08\u4FBF\u643A\u6A21\u5F0F\uFF09","portrait_width_percent":"\u7AD6\u5C4F\u5BBD\u5EA6(\u767E\u5206\u6BD4)","previous":"\u4E0A\u4E00\u66F2","previous_book":"\u4E0A\u4E00\u672C","qrcode_lan_sharing_disabled_hint":"\u8BF7\u542F\u7528\u5C40\u57DF\u7F51\u5171\u4EAB\uFF0C\u5426\u5219\u626B\u7801\u540E\u65E0\u6CD5\u8BBF\u95EE","program_directory":"\u7A0B\u5E8F\u6240\u5728\u76EE\u5F55","prompt_set_password":"\u8BF7\u8F93\u5165\u5BC6\u7801","prompt_set_username":"\u8BF7\u8F93\u5165\u7528\u6237\u540D","re_enter_password_label":"\u518D\u6B21\u8F93\u5165\u5BC6\u7801\u786E\u8BA4","read":"\u5DF2\u8BFB","read_link":"\u9605\u8BFB\u94FE\u63A5","read_only_mode":"\u53EA\u8BFB\u6A21\u5F0F","read_only_mode_description":"\u5F53\u524D\u5904\u4E8E\u53EA\u8BFB\u6A21\u5F0F\uFF0C\u65E0\u6CD5\u5728\u7F51\u9875\u7AEF\u66F4\u6539\u8BBE\u5B9A\u6216\u4E0A\u4F20\u6587\u4EF6\u3002","reader_archive_failed":"\u6253\u5F00\u6587\u4EF6\u5931\u8D25","reader_archive_ready":"\u538B\u7F29\u5305\u5DF2\u5C31\u7EEA","reader_choose_another_file":"\u70B9\u51FB\u91CD\u9009","reader_first_file_only":"\u5DF2\u9009\u62E9\u591A\u4E2A\u6587\u4EF6\uFF0C\u4EC5\u6253\u5F00\u7B2C\u4E00\u4E2A\u6587\u4EF6\u3002","reader_image_files_title":"{{count}} \u4E2A\u56FE\u7247\u6587\u4EF6","reader_images_ready":"\u56FE\u7247\u5DF2\u5C31\u7EEA","reader_install_pwa_app":"\u6DFB\u52A0\u4E3APWA\u5E94\u7528","reader_loading_wasm":"\u6B63\u5728\u52A0\u8F7D\u672C\u5730\u89E3\u538B\u6838\u5FC3...","reader_no_images_found":"\u538B\u7F29\u5305\u4E2D\u6CA1\u6709\u627E\u5230\u53EF\u9605\u8BFB\u56FE\u7247","reader_pdf_ready":"PDF\u5DF2\u5C31\u7EEA","reader_pwa_already_installed":"\u5F53\u524D\u9875\u9762\u5DF2\u7ECF\u4EE5PWA\u5E94\u7528\u65B9\u5F0F\u8FD0\u884C","reader_pwa_install_completed":"PWA\u5E94\u7528\u5DF2\u6DFB\u52A0","reader_pwa_install_ready":"\u53EF\u4EE5\u6DFB\u52A0\u4E3APWA\u5E94\u7528","reader_pwa_install_unavailable":"\u5F53\u524D\u6D4F\u89C8\u5668\u6682\u672A\u63D0\u4F9B\u6DFB\u52A0\u5F39\u7A97\uFF0C\u8BF7\u4F7F\u7528\u6D4F\u89C8\u5668\u83DC\u5355\u6DFB\u52A0\u5E94\u7528\u6216\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55\uFF0C\u4E5F\u53EF\u4EE5\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002","reader_reading_archive":"\u6B63\u5728\u8BFB\u53D6\u538B\u7F29\u5305...","reader_select_archive":"\u9009\u62E9\u672C\u5730\u6587\u4EF6","reader_select_archive_hint":"\u652F\u6301\u591A\u9009\u56FE\u7247\uFF1B\u591A\u9009 ZIP/CBZ/RAR/CBR/EPUB/PDF \u65F6\u4EC5\u6253\u5F00\u7B2C\u4E00\u4E2A\u6587\u4EF6\u3002\u6587\u4EF6\u53EA\u5728\u6D4F\u89C8\u5668\u4E2D\u8BFB\u53D6\uFF0C\u4E0D\u4F1A\u4E0A\u4F20","reader_settings":"\u9605\u8BFB\u8BBE\u7F6E","user_manual":"\u7528\u6237\u624B\u518C","electron_open_external":"\u6D4F\u89C8\u5668\u6253\u5F00","open_external_browser":"\u5916\u90E8\u6D4F\u89C8\u5668\u6253\u5F00","electron_open_settings":"\u5E94\u7528\u8BBE\u7F6E","reader_title":"\u672C\u5730\u9605\u8BFB","reading_history":"\u9605\u8BFB\u5386\u53F2","reading_progress_page":"\u9605\u8BFB\u8FDB\u5EA6\uFF08\u9875\u6570\uFF09","reading_progress_percent":"\u9605\u8BFB\u8FDB\u5EA6\uFF08\u767E\u5206\u6BD4\uFF09","reading_url_maybe":"\u9605\u8BFB\u94FE\u63A5\u53EF\u80FD\u4E3A\uFF1A","register_context_menu":"\u6CE8\u518C\u53F3\u952E\u83DC\u5355\uFF08\u201C\u4F7F\u7528Comigo\u6253\u5F00\u201D\uFF09","register_file_association":"\u6CE8\u518C\u538B\u7F29\u6587\u4EF6\u7C7B\u578B\u5173\u8054\uFF08\u4F5C\u4E3A\u5019\u9009\u6253\u5F00\u65B9\u5F0F\uFF09","register_folder_context_menu":"\u6CE8\u518C\u6587\u4EF6\u5939\u53F3\u952E\u83DC\u5355\uFF08\u201C\u4F7F\u7528Comigo\u6253\u5F00\u201D\uFF09","remote_access":"\u8FDC\u7A0B\u8BBF\u95EE","rescan_all_stores":"\u91CD\u65B0\u626B\u63CF","rescan_store":"\u626B\u63CF\u4E66\u5E93","rescan_store_in_progress":"\u6B63\u5728\u626B\u63CF\u4E66\u5E93\uFF0C\u8BF7\u7A0D\u5019...","rescan_store_added":"\u591A\u4E86 {0} \u672C\u4E66","rescan_store_added_removed":"\u65B0\u52A0 {0} \u672C\u4E66\uFF0C\u5C11\u4E86 {1} \u672C\u4E66","rescan_store_no_change":"\u6570\u91CF\u6CA1\u53D8\u5316","rescan_store_removed":"\u5C11\u4E86 {0} \u672C\u4E66","rescan_store_success":"\u4E66\u5E93\u626B\u63CF\u5B8C\u6210\uFF0C\u65B0\u589E {0} \u672C\u4E66\uFF0C\u51CF\u5C11 {1} \u672C\u4E66","reset_local_settings":"\u91CD\u7F6E\u672C\u5730\u8BBE\u7F6E","save":"\u4FDD\u5B58","save_config_success":"\u4FDD\u5B58\u8BBE\u7F6E\u6587\u4EF6\u6210\u529F\uFF01","save_success_hint":"\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002","saving":"\u4FDD\u5B58\u4E2D...","scan_error":"\u626B\u63CF\u51FA\u9519\uFF1A","scan_pdf":"\u626B\u63CFPDF\uFF1A","scan_start_hint":"\u5F00\u59CB\u626B\u63CF\uFF1A","scroll_wheel_flip":"\u9F20\u6807\u6EDA\u8F6E\u7FFB\u9875","search_books_placeholder":"\u8F93\u5165\u6587\u5B57\u641C\u7D22","search_button":"\u641C\u7D22","search_no_result":"\u672A\u627E\u5230\u5339\u914D\u4E66\u7C4D","search_result_title":"\u641C\u7D22\u7ED3\u679C(x%v)","search_result_title_with_keyword":"\u641C\u7D22\uFF1A%s (x%v)","select_store_to_operate":"\u8BF7\u5148\u9009\u62E9\u8981\u64CD\u4F5C\u7684\u4E66\u5E93","select_store_folder":"\u9009\u62E9\u4E66\u5E93\u6587\u4EF6\u5939","select_upload_target_store":"\u9009\u62E9\u4E0A\u4F20\u76EE\u6807\u4E66\u5E93","selected_file":"\u9009\u62E9\u7684\u6587\u4EF6","same_level_book_selector":"\u540C\u7EA7\u4E66\u7C4D\u5207\u6362","self_upgrade_flag":"\u68C0\u67E5\u5E76\u5347\u7EA7\u5230\u6700\u65B0\u7248\u672C\uFF08\u7ECF comigo.xyz \u83B7\u53D6 GitHub \u53D1\u5E03\uFF09","service_status":"\u670D\u52A1\u72B6\u6001","service_version":"\u670D\u52A1\u7248\u672C","settings_custom_theme":"\u4E3B\u9898\u8BBE\u7F6E","settings_custom_theme_background_color":"\u80CC\u666F\u989C\u8272","settings_custom_theme_component_color":"\u7EC4\u4EF6\u989C\u8272","settings_custom_theme_desc":"\u4E3B\u9898\u8BBE\u7F6E\u3002\u4EC5\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u4E2D\u3002\u53EF\u9009\u62E9\u5185\u7F6E\u4E3B\u9898\u6216\u201C\u81EA\u5B9A\u4E49\u4E3B\u9898\u201D\u3002","settings_custom_theme_not_active":"\u5F53\u524D\u4E3B\u9898\u4E0D\u662F\u201C\u81EA\u5B9A\u4E49\u4E3B\u9898\u201D\uFF0C\u4F7F\u7528\u5185\u7F6E\u989C\u8272\u914D\u7F6E\u3002","settings_custom_theme_pattern":"\u80CC\u666F\u82B1\u7EB9","settings_custom_theme_selector":"\u4E3B\u9898\u9009\u62E9","settings_custom_theme_text_color":"\u6587\u5B57\u989C\u8272","settings_extra":"\u5B9E\u9A8C\u529F\u80FD","settings_log_sse_closed":"\u8FDE\u63A5\u5DF2\u5173\u95ED","settings_log_sse_connected":"\u65E5\u5FD7\u670D\u52A1\u5668\u5DF2\u8FDE\u63A5","settings_log_sse_retrying":"\u91CD\u8BD5\u4E2D...","settings_log_title":"\u670D\u52A1\u5668\u5B9E\u65F6\u65E5\u5FD7","settings_network":"\u7F51\u7EDC\u8BBE\u7F6E","settings_page":"\u8BBE\u7F6E\u9875\u9762","settings_stores":"\u4E66\u5E93\u8BBE\u7F6E","short_description":"\u4E00\u4E2A\u7B80\u5355\u7684\u6F2B\u753B\u9605\u8BFB\u5668\u3002","show_file_icon":"\u663E\u793A\u6587\u4EF6\u56FE\u6807","show_filename":"\u663E\u793A\u6587\u4EF6\u540D","show_page_num":"\u663E\u793A\u9875\u7801","shutdown_hint":"\u7A0B\u5E8F\u6B63\u5728\u9000\u51FA\uFF0C\u6309 Ctrl+C \u518D\u6B21\u5F3A\u5236\u9000\u51FA","simplify_filename":"\u7B80\u5316\u6587\u4EF6\u540D","single_page_mode":"\u5355\u9875\u6A21\u5F0F","single_page_width":"\u6A2A\u5C4F\u5355\u9875\u5BBD\u5EA6:","sketch_practice_countdown":"\u5012\u8BA1\u65F6","sketch_practice_pause":"\u6682\u505C\u901F\u5199\u7EC3\u4E60","sketch_practice_start":"\u5F00\u59CB\u901F\u5199\u7EC3\u4E60","skip_and_load_full":"\u5DF2\u9605\u8BFB\u9875\u672A\u52A0\u8F7D\uFF08\u524D %d \u9875\uFF09\uFF0C\u70B9\u51FB\u4E0B\u9762\u6309\u94AE\u52A0\u8F7D\u5168\u90E8","skip_path":"\u5FFD\u7565\u8DEF\u5F84\uFF1A","sort_by_filename":"\u6309\u6587\u4EF6\u540D\u6392\u5E8F (A-Z)","sort_by_filename_reverse":"\u6309\u6587\u4EF6\u540D\u6392\u5E8F (Z-A)","sort_by_filesize":"\u6309\u6587\u4EF6\u5927\u5C0F\u6392\u5E8F (\u4ECE\u5927\u5230\u5C0F)","sort_by_filesize_reverse":"\u6309\u6587\u4EF6\u5927\u5C0F\u6392\u5E8F (\u4ECE\u5C0F\u5230\u5927)","sort_by_last_read":"\u6700\u8FD1\u9605\u8BFB","sort_by_modify_time":"\u6309\u4FEE\u6539\u65F6\u95F4\u6392\u5E8F (\u4ECE\u65B0\u5230\u65E7)","sort_by_modify_time_reverse":"\u6309\u4FEE\u6539\u65F6\u95F4\u6392\u5E8F (\u4ECE\u65E7\u5230\u65B0)","start_clear_file":"\u8FD0\u884C\u4E2D\u65AD\uFF0C\u6E05\u7406\u4E34\u65F6\u6587\u4EF6\u5939\u4E2D\u2026\u2026","store_not_exists":"\u4E66\u5E93\u8DEF\u5F84\u4E0D\u5B58\u5728","store_urls":"\u4E66\u5E93\u6587\u4EF6\u5939","store_urls_description":"\u4E66\u5E93\u6587\u4EF6\u5939\uFF0C\u652F\u6301\u7EDD\u5BF9\u76EE\u5F55\u4E0E\u76F8\u5BF9\u76EE\u5F55\u3002\u76F8\u5BF9\u76EE\u5F55\u4EE5\u5F53\u524D\u6267\u884C\u76EE\u5F55\u4E3A\u57FA\u51C6\u3002<br>\u652F\u6301\u8FDC\u7A0B\u4E66\u5E93\uFF0C\u683C\u5F0F\u7C7B\u578B\uFF1A<br>Comigo \u670D\u52A1\uFF1A\u7C7B\u4F3C https://comigo.xyz/\uFF0C\u8BED\u6CD5\uFF1Ahttp://host[:port][/base] \u6216 https://user:pass@host/base<br>SFTP\uFF1Asftp://user:pass@192.168.1.1:22/some/path<br>SMB\uFF1Asmb://guest@192.168.1.1:445/some/path<br>WebDAV\uFF1Awebdav://host/path\u3001dav://host/path \u6216 davs://host/path","store_validation_failed":"\u65E0\u6548\u7684\u4E66\u5E93\u8DEF\u5F84","submit":"\u63D0\u4EA4","supported_scan_file_formats":"\u652F\u6301\u626B\u63CF\u7684\u6587\u4EF6\u683C\u5F0F","supported_scan_file_formats_description":"\u626B\u63CF\u6587\u4EF6\u65F6\uFF0C\u7528\u4E8E\u51B3\u5B9A\u8DF3\u8FC7\uFF0C\u8FD8\u662F\u7B97\u4F5C\u4E66\u7C4D\u5904\u7406\u7684\u6587\u4EF6\u540E\u7F00","support_media_type":"\u652F\u6301\u7684\u56FE\u7247\u6587\u4EF6","support_media_type_description":"\u626B\u63CF\u538B\u7F29\u5305\u65F6\uFF0C\u7528\u4E8E\u7EDF\u8BA1\u56FE\u7247\u6570\u91CF\u7684\u56FE\u7247\u6587\u4EF6\u540E\u7F00","swipe_turn":"\u89E6\u6478\u6ED1\u52A8\u7FFB\u9875","switch":"\u5207\u6362","sync_page":"\u8FDC\u7A0B\u540C\u6B65\u9605\u8BFB","systray_check_upgrade":"\u68C0\u6D4B\u5347\u7EA7\u5E76\u91CD\u542F","systray_check_upgrade_tooltip":"\u4ECE comigo.xyz \u68C0\u67E5\u65B0\u7248\u672C\uFF0C\u82E5\u6709\u66F4\u65B0\u5219\u4E0B\u8F7D\u5E76\u91CD\u542F\u7A0B\u5E8F","systray_config_directory":"\u914D\u7F6E\u6587\u4EF6\u76EE\u5F55","systray_config_directory_tooltip":"\u6253\u5F00\u914D\u7F6E\u6587\u4EF6\u76EE\u5F55","systray_copy_url":"\u590D\u5236\u9605\u8BFB\u5730\u5740","systray_copy_url_tooltip":"\u590D\u5236\u9605\u8BFB\u5730\u5740\u5230\u526A\u8D34\u677F","wails_systray_show":"\u6253\u5F00Comigo","wails_systray_show_tooltip":"\u6253\u5F00Comigo\u7A97\u53E3","wails_delete_file":"\u5220\u9664\u6E90\u6587\u4EF6","wails_delete_file_confirm_button":"\u79FB\u5230\u7CFB\u7EDF\u5783\u573E\u6876","wails_delete_file_confirm_message":"\u786E\u5B9A\u8981\u5C06\u6B64\u4E66\u7C4D\u7684\u6E90\u6587\u4EF6\u79FB\u5230\u7CFB\u7EDF\u5783\u573E\u6876\u5417\uFF1F","wails_delete_file_confirm_title":"\u5220\u9664\u6E90\u6587\u4EF6","wails_delete_file_failed":"\u5220\u9664\u6E90\u6587\u4EF6\u5931\u8D25","wails_delete_file_not_allowed":"\u6B64\u4E66\u7C4D\u4E0D\u652F\u6301\u5220\u9664\u6E90\u6587\u4EF6","wails_delete_file_success":"\u5DF2\u79FB\u5230\u7CFB\u7EDF\u5783\u573E\u6876","wails_delete_file_unsupported":"\u5F53\u524D\u7CFB\u7EDF\u4E0D\u652F\u6301\u79FB\u5230\u5783\u573E\u6876","systray_disable_tailscale":"\u7981\u7528Tailscale","systray_enable_tailscale":"\u542F\u7528Tailscale","systray_extra":"\u5176\u4ED6","systray_extra_tooltip":"\u66F4\u591A\u7CFB\u7EDF\u96C6\u6210\u529F\u80FD","systray_language":"\u8BED\u8A00\u5207\u6362","systray_language_en":"English","systray_language_en_tooltip":"Switch to English","systray_language_ja":"\u65E5\u672C\u8A9E","systray_language_ja_tooltip":"\u65E5\u672C\u8A9E\u306B\u5207\u308A\u66FF\u3048","systray_language_tooltip":"\u5207\u6362\u754C\u9762\u8BED\u8A00","systray_language_zh":"\u4E2D\u6587","systray_language_zh_tooltip":"\u5207\u6362\u5230\u4E2D\u6587","systray_open_browser":"\u6253\u5F00\u6D4F\u89C8\u5668","systray_open_browser_tooltip":"\u5728\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00 Comigo","systray_open_directory":"\u6253\u5F00\u76EE\u5F55","systray_open_directory_tooltip":"\u6253\u5F00\u76F8\u5173\u76EE\u5F55","systray_project":"Comigo \u9879\u76EE\u5730\u5740","systray_project_tooltip":"\u6253\u5F00 Comigo \u5728 GitHub \u4E0A\u7684\u9879\u76EE\u4E3B\u9875","systray_quit":"\u9000\u51FA","systray_quit_tooltip":"\u9000\u51FA Comigo","systray_toggle_tailscale_tooltip":"\u5207\u6362Tailscale\u72B6\u6001","systray_tooltip":"Comigo \u6F2B\u753B\u9605\u8BFB\u5668","tailscale_auth_key":"Tailscale\u9884\u6388\u6743\u5BC6\u94A5","tailscale_auth_key_description":"Tailscale\u9884\u6388\u6743\u5BC6\u94A5\uFF08TS_AUTHKEY\uFF09\uFF0C\u7528\u4E8E\u5728\u65E0\u6D4F\u89C8\u5668\u73AF\u5883\u81EA\u52A8\u8BA4\u8BC1\u3002","tailscale_auth_url_is":"\u8981\u542F\u52A8 Tailscale \u670D\u52A1\u5668\uFF0C\u8BF7\u8BBE\u7F6E TS_AUTHKEY \u540E\u91CD\u542F\uFF0C\u6216\u8BBF\u95EE\u8BA4\u8BC1\u94FE\u63A5\uFF1A","remote_tailcat":"\u8FDC\u7A0B\u8FDE\u63A5\uFF08Tailcat\uFF09","remote_tailscale":"\u8FDC\u7A0B\u8FDE\u63A5\uFF08Tailscale\uFF09","device_name_description":"Tailcat \u548C Tailscale \u5171\u7528\u6B64\u540D\u79F0\u3002\u7559\u7A7A\u4F7F\u7528\u7CFB\u7EDF\u4E3B\u673A\u540D\uFF0C\u4FDD\u5B58\u540E\u5DF2\u542F\u7528\u7684\u8FDE\u63A5\u4F1A\u91CD\u65B0\u8FDE\u63A5\u3002","device_name":"\u8BBE\u5907\u540D\u79F0","tailcat_generate":"\u751F\u6210\u5BC6\u94A5","tailcat_admin":"Tailcat \u7BA1\u7406\u5458\u6743\u9650","tailcat_leader":"\u4E3B\u8282\u70B9","tailcat_backup":"\u5907\u7528\u7BA1\u7406\u5458","tailcat_searching":"\u6B63\u5728\u5BFB\u627E\u7BA1\u7406\u5458","tailcat_blocked":"\u672C\u673A\u5DF2\u88AB\u8E22\u51FA","tailcat_kick":"\u8E22\u51FA","tailcat_unblock":"\u89E3\u9664\u5C01\u7981","tailcat_remove":"\u8E22\u51FA\u6B64\u8282\u70B9\u5E76\u963B\u6B62\u5B83\u7528\u5F53\u524D\u8EAB\u4EFD\u91CD\u65B0\u52A0\u5165\uFF1F","tailcat_hint":"\u6240\u6709\u8BBE\u5907\u586B\u5199\u76F8\u540C\u7684\u968F\u673A\u5BC6\u94A5\u3002\u81F3\u5C11\u542F\u7528\u4E00\u53F0\u7BA1\u7406\u5458\uFF0C\u6309\u4E0A\u7EBF\u987A\u5E8F\u81EA\u52A8\u63A5\u7BA1\u3002\u5404\u8BBE\u5907\u53EF\u9009\u62E9\u4E0D\u540C\u4E2D\u7EE7\u533A\u3002\u8BF7\u4EC5\u5411\u53EF\u4FE1\u8BBE\u5907\u5206\u4EAB\u5BC6\u94A5\u3002","tailcat_ready":"\u5DF2\u5C31\u7EEA","tailcat_port_error":"\u7AEF\u53E3\u65E0\u6548\u6216\u5DF2\u88AB\u5360\u7528\uFF0C\u8BF7\u66F4\u6362\u7AEF\u53E3\u3002","tailcat_lan":"\u5C40\u57DF\u7F51\u5171\u4EAB","tailcat_lan_confirm":"\u5C40\u57DF\u7F51\u5185\u7684\u5176\u4ED6\u8BBE\u5907\u5C06\u53EF\u4EE5\u8BBF\u95EE\u8BE5\u9605\u8BFB\u5668\u3002\u8BF7\u786E\u8BA4\u8FDC\u7AEF\u5DF2\u8BBE\u7F6E\u767B\u5F55\u4FDD\u62A4\u3002","tailcat_port":"\u672C\u5730\u7AEF\u53E3","tailcat_retry":"\u91CD\u65B0\u8FDE\u63A5","tailcat_store_in_use":"\u6B64\u7AEF\u53E3\u4ECD\u7528\u4E8E\u8FDC\u7A0B\u4E66\u5E93\uFF0C\u8BF7\u5148\u79FB\u9664\u5BF9\u5E94\u4E66\u5E93\u3002","tailcat_direct":"\u76F4\u8FDE","enable_tailcat":"\u542F\u7528 Tailcat","tailcat_key":"\u5171\u4EAB\u5BC6\u94A5\uFF08\u81F3\u5C11 16 \u4E2A\u5B57\u7B26\uFF09","tailcat_show":"\u663E\u793A\u5BC6\u94A5","tailcat_hide":"\u9690\u85CF\u5BC6\u94A5","tailcat_copy_key":"\u590D\u5236\u5BC6\u94A5","tailcat_key_denied":"\u65E0\u6CD5\u8BFB\u53D6\u5BC6\u94A5\u3002\u8BF7\u5728\u670D\u52A1\u6240\u5728\u8BBE\u5907\u64CD\u4F5C\uFF0C\u6216\u767B\u5F55\u540E\u518D\u8BD5\u3002","tailcat_region":"\u4E2D\u7EE7\u533A","tailcat_save":"\u4FDD\u5B58 Tailcat \u8BBE\u7F6E","tailcat_starting":"\u6B63\u5728\u542F\u52A8 Tailcat","tailcat_waiting":"\u7B49\u5F85\u8FDE\u63A5","tailcat_failed":"\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u5E76\u91CD\u65B0\u542F\u7528","tailcat_invalid":"\u8BF7\u586B\u5199\u81F3\u5C11 16 \u4E2A\u5B57\u7B26\u7684\u5BC6\u94A5\uFF0C\u9009\u62E9\u6709\u6548\u4E2D\u7EE7\u533A\u3002","tailscale_port":"Tailscale\u76D1\u542C\u7AEF\u53E3","tailscale_port_description":"Tailscale\u76D1\u542C\u7AEF\u53E3\u3002\u9ED8\u8BA4443\uFF0C\u81EA\u52A8\u542F\u7528TLS\u3002","tailscale_reading_url":"\u901A\u8FC7 Tailscale \u8BBF\u95EE\u7684\u9605\u8BFB\u94FE\u63A5\u4E3A\uFF1A","tailscale_settings_submitted_check_status":"Tailscale\u8BBE\u7F6E\u5DF2\u63D0\u4EA4\uFF0C\u8BF7\u67E5\u770BTailscale\u72B6\u6001","tailscale_status":"Tailscale\u72B6\u6001","temp_folder_error":"\u4E34\u65F6\u6587\u4EF6\u5939\u8BBE\u7F6E\u5931\u8D25\u3002","temp_folder_path":"\u4E34\u65F6\u6587\u4EF6\u5939\u8DEF\u5F84\uFF1A","theme_option_cmyk":"\u56DB\u8272\u5370\u8C61","theme_option_coffee":"\u5496\u5561\u9187\u9999","theme_option_cupcake":"\u7EB8\u676F\u751C\u70B9","theme_option_custom":"\u81EA\u5B9A\u4E3B\u9898","theme_option_cyberpunk":"\u8D5B\u535A\u670B\u514B","theme_option_dark":"\u6697\u8272\u4E3B\u9898","theme_option_dracula":"\u591C\u9B45\u53E4\u5821","theme_option_halloween":"\u5357\u74DC\u8BE1\u591C","theme_option_light":"\u4EAE\u8272\u4E3B\u9898","theme_option_red_white_game":"\u7EA2\u767D\u6E38\u620F","theme_option_nord":"\u5317\u5883\u971C\u84DD","theme_option_random":"\u968F\u673A\u6A21\u677F","theme_option_retro":"\u5348\u540E\u7EA2\u8336","theme_option_valentine":"\u60C5\u4EBA\u871C\u8BED","theme_option_winter":"\u96EA\u5883\u6E05\u6668","timeout":"\u767B\u5F55 Cookie/JWT \u7684\u6709\u6548\u671F\uFF08\u5206\u949F\uFF09","timeout_description":"\u767B\u5F55 Cookie \u548C JWT \u7684\u6709\u6548\u671F\uFF0C\u5355\u4F4D\u4E3A\u5206\u949F\uFF1B\u4E0D\u5F71\u54CD\u626B\u63CF\u6216\u7F51\u7EDC\u8BF7\u6C42\u8D85\u65F6\u3002","timeout_label":"\u8FC7\u671F\u65F6\u95F4","timeout_limit_for_scan":"\u626B\u63CF/\u8FDC\u7A0B\u4E66\u5E93\u8D85\u65F6","timeout_limit_for_scan_description":"\u626B\u63CF\u6587\u4EF6\u6216\u8BBF\u95EE\u8FDC\u7A0B\u4E66\u5E93\u7684\u8D85\u65F6\u65F6\u95F4\uFF0C\u5355\u4F4D\u4E3A\u79D2\u3002\u8D85\u8FC7\u8BE5\u65F6\u95F4\u4F1A\u653E\u5F03\u5F53\u524D\u6587\u4EF6\u6216\u8FDC\u7AEF\u8BF7\u6C42\uFF0C\u9ED8\u8BA4 20 \u79D2\u3002","tls_crt":"TLS/SSL\u8BC1\u4E66\u6587\u4EF6\u8DEF\u5F84","tls_enable":"\u542F\u7528 HTTPS\uFF0C\u5FC5\u987B\u540C\u65F6\u63D0\u4F9B --tls-crt \u548C --tls-key","tls_key":"TLS/SSL\u5BC6\u94A5\u6587\u4EF6\u8DEF\u5F84","tui_backend_failed":"\u540E\u53F0\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u67E5\u770B\u65E5\u5FD7\u9762\u677F\u3002","tui_btn_copy_url":"\u590D\u5236URL","tui_btn_open_browser":"\u8C03\u7528\u6D4F\u89C8\u5668\u6253\u5F00","tui_btn_terminal_reader":"\u7EC8\u7AEF\u9605\u8BFB","tui_controls_hint":"Enter/Space \u7EC8\u7AEF\u9605\u8BFB, Backspace \u8FD4\u56DE, Tab \u5207\u6362\u7126\u70B9, c \u56FE\u7247/ANSI","tui_cover_disabled":"\u5C01\u9762\u9884\u89C8\u5DF2\u5173\u95ED","tui_cover_loading":"\u6B63\u5728\u52A0\u8F7D\u5C01\u9762...","tui_cover_no_selection":"\u672A\u9009\u62E9\u4E66\u7C4D","tui_cover_too_small":"\u9884\u89C8\u7A7A\u95F4\u4E0D\u8DB3","tui_copy_failed":"\u590D\u5236\u5931\u8D25: %s","tui_current_size":"\u5F53\u524D\u5927\u5C0F: %dx%d","tui_entered_sub_shelf":"\u5DF2\u8FDB\u5165\u5B50\u4E66\u67B6: %s","tui_go_back":"\u8FD4\u56DE\u4E0A\u4E00\u7EA7","tui_image_mode_ansi_enabled":"\u5DF2\u5207\u6362\u5230 ANSI \u6A21\u5F0F","tui_image_mode_incompatible":"\u5F53\u524D\u7EC8\u7AEF\u4E0D\u517C\u5BB9\uFF0C\u8BF7\u5207\u6362\u5176\u4ED6\u7EC8\u7AEF\u6216\u4FEE\u6539\u8BBE\u7F6E","tui_image_mode_native_enabled":"\u5DF2\u5207\u6362\u5230\u56FE\u7247\u6A21\u5F0F: %s","tui_log_scrolling":"-- \u65E5\u5FD7\u6EDA\u52A8\u4E2D %d/%d --","tui_mode_flip":"\u7FFB\u9875\u9605\u8BFB","tui_mode_scroll":"\u5377\u8F74\u9605\u8BFB","tui_modal_ok":"OK","tui_modal_title_notice":"\u63D0\u793A","tui_no_logs":"\u6682\u65E0\u65E5\u5FD7","tui_no_shelf_content":"\u672A\u627E\u5230\u4E66\u7C4D","tui_no_url_available":"\u6682\u65E0\u53EF\u7528 URL","tui_open_browser_failed":"\u6253\u5F00\u6D4F\u89C8\u5668\u5931\u8D25: %s","tui_opened_url":"\u5DF2\u6253\u5F00: %s","tui_opening_url":"\u6B63\u5728\u6253\u5F00: %s","tui_page_count":"%d \u9875","tui_panel_log":"\u65E5\u5FD7\u9762\u677F","tui_panel_preview":"\u9884\u89C8","tui_panel_shelf":"\u4E66\u67B6\u9762\u677F","tui_path_prefix":"\u8DEF\u5F84: ","tui_qr_gen_failed":"\u4E8C\u7EF4\u7801\u751F\u6210\u5931\u8D25","tui_qr_selected":"\u9009\u4E2D: %s","tui_qr_shelf_url":"\u5F53\u524D\u4E66\u67B6 URL:","tui_qr_unavailable":"\u4E8C\u7EF4\u7801\u6682\u4E0D\u53EF\u7528","tui_readable_books_count":"\u5171 %d \u672C\u53EF\u8BFB\u4E66\u7C4D","tui_root_dir":"\u6839\u76EE\u5F55","tui_service_started":"ComiGo \u670D\u52A1\u5DF2\u542F\u52A8\uFF0C\u4E66\u67B6\u4E0E\u65E5\u5FD7\u4F1A\u6301\u7EED\u5237\u65B0\u3002","tui_shelf_empty":"\u4E66\u67B6\u4E3A\u7A7A","tui_shelf_empty_hint":"\u8BF7\u7B49\u5F85\u626B\u63CF\u5B8C\u6210\uFF0C\u6216\u68C0\u67E5\u4E66\u5E93\u8DEF\u5F84\u8BBE\u7F6E\u3002","tui_shelf_not_initialized":"\u4E66\u67B6\u5C1A\u672A\u521D\u59CB\u5316","tui_shelf_waiting_hint":"\u626B\u63CF\u5B8C\u6210\u540E\u8FD9\u91CC\u4F1A\u663E\u793A\u9876\u5C42\u4E66\u67B6\u3002","tui_shelf_waiting_init":"\u6B63\u5728\u7B49\u5F85\u4E66\u67B6\u521D\u59CB\u5316...","tui_starting_service":"\u6B63\u5728\u542F\u52A8 ComiGo \u670D\u52A1...","tui_status_failed":"\u542F\u52A8\u5931\u8D25","tui_status_running":"\u8FD0\u884C\u4E2D","tui_status_starting":"\u542F\u52A8\u4E2D","tui_sub_shelf_items":"\u5B50\u4E66\u67B6 | %d \u4E2A\u5B50\u9879","tui_sub_shelf_no_content":"\u5F53\u524D\u5B50\u4E66\u67B6\u6682\u65E0\u53EF\u663E\u793A\u5185\u5BB9","tui_sub_shelf_not_found":"\u672A\u627E\u5230\u5BF9\u5E94\u5B50\u4E66\u67B6","tui_tag_back":"[\u8FD4\u56DE]","tui_tag_book":"[\u4E66\u7C4D]","tui_tag_group":"[\u5B50\u67B6]","tui_tag_store":"[\u4E66\u5E93]","tui_terminal_too_small":"\u7EC8\u7AEF\u7A97\u53E3\u8FC7\u5C0F\uFF0C\u8BF7\u81F3\u5C11\u8C03\u6574\u5230 %dx%d\u3002","tui_terminal_reader_auto_hint":"\u81EA\u52A8\u7FFB\u9875 %d\u79D2  +/- \u8C03\u6574\u95F4\u9694  a \u505C\u6B62  f \u5168\u5C4F  c \u56FE\u7247/ANSI  q \u8FD4\u56DE","tui_terminal_reader_auto_interval":"\u81EA\u52A8\u7FFB\u9875\u95F4\u9694: %d \u79D2","tui_terminal_reader_auto_reached_end":"\u5DF2\u5230\u6700\u540E\u4E00\u9875\uFF0C\u81EA\u52A8\u7FFB\u9875\u5DF2\u505C\u6B62","tui_terminal_reader_auto_started":"\u81EA\u52A8\u7FFB\u9875\u5DF2\u542F\u52A8: %d \u79D2","tui_terminal_reader_auto_stopped":"\u81EA\u52A8\u7FFB\u9875\u5DF2\u505C\u6B62","tui_terminal_reader_hint":"\u2191/\u2190/PgUp \u4E0A\u4E00\u9875  \u2193/\u2192/PgDn/Space \u4E0B\u4E00\u9875  f \u5168\u5C4F  a \u81EA\u52A8  c \u56FE\u7247/ANSI  q \u8FD4\u56DE","tui_terminal_reader_loading":"\u6B63\u5728\u52A0\u8F7D\u9875\u9762...","tui_terminal_reader_no_book":"\u8BF7\u9009\u62E9\u4E00\u672C\u4E66\u518D\u4F7F\u7528\u7EC8\u7AEF\u9605\u8BFB","tui_terminal_reader_no_pages":"\u5F53\u524D\u4E66\u7C4D\u6CA1\u6709\u53EF\u663E\u793A\u9875\u9762","tui_terminal_reader_page_missing":"\u9875\u9762\u4E0D\u5B58\u5728","tui_type_audio":"\u97F3\u9891","tui_type_html":"HTML \u6587\u4EF6","tui_type_raw":"\u539F\u59CB\u6587\u4EF6","tui_type_video":"\u89C6\u9891","tui_url_copied":"\u5DF2\u590D\u5236URL: %s","type_or_paste_content":"\u952E\u5165\u6216\u7C98\u8D34\u5185\u5BB9","ui_suggest_reload_default":"\u670D\u52A1\u5668\u7AEF\u6570\u636E\u5DF2\u66F4\u65B0\uFF0C\u662F\u5426\u5237\u65B0\u9875\u9762\u4EE5\u67E5\u770B\u6700\u65B0\u754C\u9762\uFF1F","ui_suggest_reload_reason_auto_library_rescan_done":"\u5B9A\u65F6\u4E66\u5E93\u626B\u63CF\u5DF2\u5B8C\u6210\uFF0C\u9875\u9762\u5C06\u81EA\u52A8\u5237\u65B0\u3002","ui_suggest_reload_reason_debug_toggle":"\u8C03\u8BD5\u6A21\u5F0F\u5DF2\u5207\u6362\uFF0C\u662F\u5426\u5237\u65B0\u9875\u9762\u4EE5\u52A0\u8F7D\u76F8\u5173\u8BBE\u7F6E\u9879\uFF1F","ui_suggest_reload_reason_library_rescan_done":"\u4E66\u5E93\u626B\u63CF\u5DF2\u5B8C\u6210\uFF0C\u9875\u9762\u5C06\u81EA\u52A8\u5237\u65B0\u3002","ui_suggest_reload_reason_login_settings_changed":"\u767B\u5F55\u8BBE\u7F6E\u5DF2\u66F4\u65B0\uFF0C\u662F\u5426\u5237\u65B0\u9875\u9762\uFF1F","ui_suggest_reload_reason_plugins_changed":"\u63D2\u4EF6\u72B6\u6001\u5DF2\u53D8\u66F4\uFF0C\u662F\u5426\u5237\u65B0\u9875\u9762\u4EE5\u751F\u6548\uFF1F","ui_suggest_reload_reason_server_config_changed":"\u7F51\u7EDC\u6216\u670D\u52A1\u76F8\u5173\u8BBE\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u662F\u5426\u5237\u65B0\u9875\u9762\uFF1F","ui_suggest_reload_reason_single_store_rescan_done":"\u8BE5\u4E66\u5E93\u5DF2\u91CD\u65B0\u626B\u63CF\u5B8C\u6210\uFF0C\u9875\u9762\u5C06\u81EA\u52A8\u5237\u65B0\u3002","unable_to_extract_images_from_pdf":"\u65E0\u6CD5\u4ECEPDF\u4E2D\u63D0\u53D6\u56FE\u7247","unknown":"\u672A\u77E5","unregister_context_menu":"\u6E05\u7406\u53F3\u952E\u83DC\u5355\uFF08\u201C\u4F7F\u7528Comigo\u6253\u5F00\u201D\uFF09","unregister_file_association":"\u6E05\u7406\u538B\u7F29\u6587\u4EF6\u7C7B\u578B\u5173\u8054\uFF08\u79FB\u9664Comigo\u5019\u9009\u9879\uFF09","unregister_folder_context_menu":"\u6E05\u7406\u6587\u4EF6\u5939\u53F3\u952E\u83DC\u5355\uFF08\u201C\u4F7F\u7528Comigo\u6253\u5F00\u201D\uFF09","unsupported_file_type":"\u4E0D\u652F\u6301\u7684\u6587\u4EF6\u7C7B\u578B\uFF1A","upgrade_already_latest":"\u5F53\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C\uFF08\u672C\u5730 %s\uFF0C\u8FDC\u7A0B %s\uFF09\u3002","upgrade_archive_unsupported":"\u4E0D\u652F\u6301\u7684\u538B\u7F29\u5305\u683C\u5F0F\uFF1A%s","upgrade_binary_not_found":"\u89E3\u538B\u5305\u4E2D\u672A\u627E\u5230 comi \u6216 comi.exe\u3002","upgrade_checking_release":"\u6B63\u5728\u68C0\u67E5\u6700\u65B0\u7248\u672C\u2026","upgrade_download_failed":"\u4E0B\u8F7D\u5931\u8D25\uFF1A%v","upgrade_downloading":"\u6B63\u5728\u4E0B\u8F7D\uFF1A%s","upgrade_extract_failed":"\u89E3\u538B\u5931\u8D25\uFF1A%v","upgrade_fetch_release_failed":"\u83B7\u53D6\u53D1\u5E03\u4FE1\u606F\u5931\u8D25\uFF1A%v","upgrade_http_status":"\u8BF7\u6C42\u5931\u8D25\uFF1AHTTP %s","upgrade_invalid_version_compare":"\u65E0\u6CD5\u6BD4\u8F83\u7248\u672C\u53F7\uFF08\u672C\u5730 %q \u8FDC\u7A0B %q\uFF09\uFF0C\u8DF3\u8FC7\u5347\u7EA7\u3002","upgrade_new_version":"\u53D1\u73B0\u65B0\u7248\u672C %s\uFF08\u5F53\u524D %s\uFF09\uFF0C\u5F00\u59CB\u4E0B\u8F7D\u2026","upgrade_no_matching_asset":"\u8BE5\u7248\u672C\u53D1\u5E03\u4E2D\u672A\u627E\u5230\u4E0E\u672C\u673A\u5339\u914D\u7684\u5B89\u88C5\u5305\uFF08%s\uFF09\u3002","upgrade_replace_failed":"\u66FF\u6362\u53EF\u6267\u884C\u6587\u4EF6\u5931\u8D25\uFF1A%v","upgrade_success":"\u5347\u7EA7\u5B8C\u6210\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C\u7A0B\u5E8F\u4EE5\u4F7F\u7528\u65B0\u7248\u672C\u3002","upgrade_tray_dmg_failed":"\u5904\u7406 macOS \u5B89\u88C5\u955C\u50CF\u5931\u8D25\uFF1A%v","upgrade_tray_failed":"\u6258\u76D8\u5347\u7EA7\u5931\u8D25\uFF1A%v","upgrade_tray_no_asset":"\u672A\u627E\u5230\u4E0E\u672C\u673A\u6258\u76D8\u7248\u5BF9\u5E94\u7684\u5B89\u88C5\u5305\u3002","upgrade_tray_restart_failed":"\u5347\u7EA7\u540E\u91CD\u542F\u8FDB\u7A0B\u5931\u8D25\uFF1A%v","upgrade_unsupported_arch":"\u5F53\u524D\u7CFB\u7EDF/\u67B6\u6784\u4E0D\u652F\u6301\u901A\u8FC7\u6B64\u547D\u4EE4\u81EA\u5347\u7EA7\uFF1A%s/%s","err_remote_comigo_unsupported_version":"\u4E0D\u652F\u6301\u8FDC\u7A0B Comigo \u7248\u672C\u201C%s\u201D\uFF0C\u8BF7\u5347\u7EA7\u5230 %s \u6216\u66F4\u9AD8\u7248\u672C\u3002","upload_disable_hint":"\u4E0A\u4F20\u529F\u80FD\u5DF2\u7981\u7528","upload_create_file_failed":"\u65E0\u6CD5\u521B\u5EFA\u6587\u4EF6 %s","upload_file_too_large":"\u6587\u4EF6 %s \u8D85\u8FC7\u5927\u5C0F\u9650\u5236","upload_file_type_not_allowed":"\u6587\u4EF6\u7C7B\u578B\u4E0D\u5141\u8BB8: %s (\u7C7B\u578B: %s)","upload_failed_network_error":"\u4E0A\u4F20\u5931\u8D25: \u7F51\u7EDC\u9519\u8BEF","upload_file":"\u4E0A\u4F20\u6587\u4EF6","upload_no_files":"\u6CA1\u6709\u4E0A\u4F20\u6587\u4EF6","upload_open_file_failed":"\u65E0\u6CD5\u6253\u5F00\u6587\u4EF6 %s","upload_page":"\u4E0A\u4F20\u9875\u9762","upload_parse_form_failed":"\u89E3\u6790\u8868\u5355\u5931\u8D25","upload_save_database_failed":"\u4FDD\u5B58\u6570\u636E\u5E93\u5931\u8D25: %s","upload_save_file_failed":"\u65E0\u6CD5\u4FDD\u5B58\u6587\u4EF6 %s","upload_scan_failed":"\u626B\u63CF\u4E0A\u4F20\u76EE\u5F55\u5931\u8D25: %s","uploading":"\u4E0A\u4F20\u4E2D...","use_cache":"\u672C\u5730\u56FE\u7247\u7F13\u5B58","use_cache_description":"\u542F\u7528\u672C\u5730\u56FE\u7247\u89E3\u538B\u7F13\u5B58\uFF0C\u9ED8\u8BA4\u7981\u7528\u3002","username":"\u7528\u6237\u540D","value_already_exists_do_not_add_again":"\u8BE5\u503C\u5DF2\u5B58\u5728\uFF0C\u8BF7\u52FF\u91CD\u590D\u6DFB\u52A0","verify_link":"\u9A8C\u8BC1\u94FE\u63A5","view_all_reading_history":"\u67E5\u770B\u5168\u90E8\u9605\u8BFB\u5386\u53F2","webp_setting_error":"webp\u8BBE\u7F6E\u9519\u8BEF\u3002","webp_setting_save_completed":"webp\u8BBE\u7F6E\u4FDD\u5B58\u6210\u529F\u3002","websocket_error":"websocket\u9519\u8BEF\uFF1A","width_use_fixed_value":"\u6A2A\u5C4F\u5BBD\u5EA6: \u56FA\u5B9A\u503Cpx","width_use_percent":"\u6A2A\u5C4F\u5BBD\u5EA6: \u767E\u5206\u6BD4%","working_directory":"\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55","zip_encode":"\u6307\u5B9Azip\u6587\u4EF6\u7F16\u7801\uFF08gbk\u3001shiftjis\u7B49\uFF09","zip_file_text_encoding":"\u975EUTF-8","zip_file_text_encoding_description":"\u975E UTF-8 ZIP \u6587\u4EF6\u540D\u4F7F\u7528\u7684\u7F16\u7801\uFF0C\u4F8B\u5982 gbk\u3001shiftjis\u3002\u4FEE\u6539\u540E\u81EA\u52A8\u91CD\u65B0\u626B\u63CF\u672C\u5730 ZIP \u4E66\u7C4D\u3002","server_control":"\u670D\u52A1\u63A7\u5236","online_users":"\u5728\u7EBF\u7528\u6237","online_devices":"\u5728\u7EBF\u8BBE\u5907","active_connections":"\u5B9E\u65F6\u8FDE\u63A5","server_books":"\u4E66\u7C4D\u6570\u91CF","server_version":"\u7248\u672C","server_refresh":"\u5237\u65B0\u72B6\u6001","server_restart":"\u91CD\u542F\u670D\u52A1","server_restarting":"\u6B63\u5728\u91CD\u542F\u670D\u52A1\u2026","server_receive_rate":"\u63A5\u6536\u901F\u5EA6","server_send_rate":"\u53D1\u9001\u901F\u5EA6","server_received":"\u7D2F\u8BA1\u63A5\u6536","server_sent":"\u7D2F\u8BA1\u53D1\u9001","server_traffic_total":"\u672C\u6B21\u8FD0\u884C\u603B\u6D41\u91CF","server_traffic_description":"\u7EDF\u8BA1\u672C\u6B21\u8FDB\u7A0B\u8FD0\u884C\u7684 HTTP \u6B63\u6587\u6536\u53D1\uFF0C\u91CD\u542F\u8FDB\u7A0B\u540E\u5F52\u96F6\u3002\u901F\u5EA6\u4E3A\u6700\u8FD1 5 \u79D2\u5E73\u5747\u503C\u3002","server_copy_url":"\u590D\u5236\u9605\u8BFB\u5730\u5740","server_show_qr":"\u9605\u8BFB\u4E8C\u7EF4\u7801","server_check_update":"\u68C0\u6D4B\u66F4\u65B0","server_release_page":"\u67E5\u770B\u53D1\u5E03\u9875\u9762","server_update_unchecked":"\u5C1A\u672A\u68C0\u67E5\u66F4\u65B0","server_update_unknown":"\u65E0\u6CD5\u6BD4\u8F83\u5F00\u53D1\u7248\u672C","server_update_available":"\u53D1\u73B0\u65B0\u7248\u672C","server_update_latest":"\u5DF2\u662F\u6700\u65B0\u7248\u672C","server_url_copied":"\u9605\u8BFB\u5730\u5740\u5DF2\u590D\u5236","server_copy_failed":"\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u590D\u5236\u5730\u5740","no_default_library":"\u4E0D\u81EA\u52A8\u6DFB\u52A0\u9ED8\u8BA4\u4E66\u5E93","autostart_label":"\u5F00\u673A\u542F\u52A8","autostart_description":"\u767B\u5F55\u5F53\u524D\u7528\u6237\u540E\u81EA\u52A8\u542F\u52A8\u6B64\u7248\u672C\u7684 Comigo\u3002\u5F00\u542F\u6216\u5173\u95ED\u4E0D\u4F1A\u4E2D\u65AD\u5F53\u524D\u9605\u8BFB\u3002","autostart_unavailable":"\u65E0\u6CD5\u67E5\u8BE2\u81EA\u542F\u52A8\u72B6\u6001\uFF0C\u6216\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u7528\u6237\u670D\u52A1\u3002","autostart_failed":"\u8BBE\u7F6E\u81EA\u542F\u52A8\u5931\u8D25\u3002","cli_run":"\u524D\u53F0\u8FD0\u884C Comigo","cli_start":"\u540E\u53F0\u542F\u52A8 Comigo\uFF08\u522B\u540D\uFF1Ago\uFF09","cli_stop":"\u505C\u6B62 CLI \u8FDB\u7A0B\uFF1B\u591A\u4E2A\u5339\u914D\u5B9E\u4F8B\u65F6\u9009\u62E9\u4E00\u4E2A\u6216\u5168\u90E8\u505C\u6B62","cli_reload":"\u4ECE TOML \u91CD\u8F7D\u914D\u7F6E\uFF08--config \u7528\u4E8E\u5B9A\u4F4D\u8FDB\u7A0B\u7684\u914D\u7F6E\u76EE\u5F55\uFF09","cli_upgrade":"\u5C06 Comigo \u5347\u7EA7\u5230\u6700\u65B0\u7248\u672C","cli_version":"\u6253\u5370\u7248\u672C","cli_start_failed":"\u540E\u53F0\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u67E5\u770B %s\uFF1A%v","cli_started":"Comigo \u5DF2\u5C31\u7EEA\u5E76\u5728\u540E\u53F0\u8FD0\u884C\uFF08PID %d\uFF0C\u5B9E\u9645\u7AEF\u53E3 %d\uFF09\uFF1B\u9605\u8BFB\u5730\u5740\uFF1A%s\uFF1B\u65E5\u5FD7\uFF1A%s","cli_not_running":"\u672A\u627E\u5230\u6B63\u5728\u8FD0\u884C\u7684 Comigo \u8FDB\u7A0B","cli_stop_timeout":"\u7B49\u5F85 Comigo \u505C\u6B62\u8D85\u65F6","cli_reload_no_config":"\u6CA1\u6709\u53EF\u91CD\u8F7D\u7684\u914D\u7F6E\u6587\u4EF6\uFF0C\u8BF7\u7528 --config \u6307\u5B9A TOML \u6587\u4EF6","err_tls_certificate_required":"\u542F\u7528 TLS \u5FC5\u987B\u540C\u65F6\u8BBE\u7F6E\u6709\u6548\u7684\u8BC1\u4E66\u548C\u5BC6\u94A5\u6587\u4EF6\u3002","err_auto_tls_requirements":"\u81EA\u52A8 TLS \u9700\u8981\u6709\u6548\u57DF\u540D\u548C\u5C40\u57DF\u7F51\u8BBF\u95EE\uFF0C\u4E14\u4E0D\u80FD\u4E0E\u81EA\u5B9A\u4E49 TLS \u540C\u65F6\u542F\u7528\u3002","cli_multiple_processes":"\u627E\u5230\u591A\u4E2A\u8FD0\u884C\u4E2D\u7684\u5B9E\u4F8B\uFF0C\u8BF7\u7528 --port \u6307\u5B9A\u76EE\u6807\u7684\u542F\u52A8\u7AEF\u53E3\u3002","cli_flags_scope":"\u542F\u52A8\u53C2\u6570\u7528\u4E8E run/start \u6216\u9ED8\u8BA4\u5165\u53E3\u3002stop \u8DE8\u914D\u7F6E\u76EE\u5F55\u5217\u51FA\u672C\u673A CLI \u8FDB\u7A0B\uFF0C\u53EF\u7528 --config \u548C --port \u7F29\u5C0F\u8303\u56F4\u3002reload \u7528 --config \u5B9A\u4F4D\u914D\u7F6E\uFF0C\u591A\u4E2A\u5339\u914D\u5B9E\u4F8B\u65F6\u7528 --port \u9009\u62E9\u542F\u52A8\u7AEF\u53E3\u3002","cli_process_commands_only":"\u8FDB\u7A0B\u547D\u4EE4 start/go\u3001stop \u548C reload \u4EC5\u652F\u6301 comi CLI\u3002","cli_status":"\u663E\u793A\u672C\u673A CLI \u5B9E\u4F8B\u53CA\u540C\u540D\u5019\u9009\u8FDB\u7A0B\u7684 PID\u3001\u72B6\u6001\u548C\u7AEF\u53E3\uFF08\u522B\u540D\uFF1Als\u3001ps\uFF09","cli_status_running":"\u8FD0\u884C\u4E2D\uFF08PID %d\uFF0C\u5B9E\u9645\u7AEF\u53E3 %d\uFF09\uFF1B\u9605\u8BFB\u5730\u5740\uFF1A%s","cli_status_process":"\u4EC5\u540D\u79F0\u5339\u914D\uFF08PID %d\uFF09\uFF1B\u76D1\u542C\u7AEF\u53E3\uFF1A%s\uFF08\u672A\u786E\u8BA4 Comigo \u8EAB\u4EFD\u53CA\u9605\u8BFB\u670D\u52A1\u5C31\u7EEA\uFF09","cli_status_no_listener":"\u672A\u53D1\u73B0\u76D1\u542C\u7AEF\u53E3","cli_status_ports_unavailable":"\u65E0\u6CD5\u8BFB\u53D6\uFF08\u6743\u9650\u4E0D\u8DB3\u6216\u5E73\u53F0\u4E0D\u652F\u6301\uFF09","cli_status_scan_failed":"\u65E0\u6CD5\u679A\u4E3E\u672C\u673A\u8FDB\u7A0B\uFF1A%v","cli_status_details":"comi status\u3001comi ls \u548C comi ps \u5B8C\u5168\u76F8\u540C\uFF1A\u8DE8\u914D\u7F6E\u76EE\u5F55\u67E5\u8BE2\uFF0C\u4E0D\u6309 --config \u6216 --port \u7B5B\u9009\u3002\u6392\u9664\u81EA\u8EAB PID\uFF0C\u4EE5\u53CA\u80FD\u4ECE\u547D\u4EE4\u884C\u8BC6\u522B\u51FA\u7684\u67E5\u8BE2\u3001\u5E2E\u52A9\u548C\u7BA1\u7406\u547D\u4EE4\u3002\u901A\u8FC7\u672C\u673A\u7BA1\u7406\u901A\u9053\u7684\u4EE4\u724C\u548C PID \u9A8C\u8BC1\u7684\u5B9E\u4F8B\u663E\u793A\u5F53\u524D\u5B9E\u9645\u9605\u8BFB\u7AEF\u53E3\u4E0E\u5730\u5740\uFF0C\u5305\u62EC\u91CD\u8F7D\u540E\u7684\u7AEF\u53E3\u53D8\u5316\uFF1B\u6B8B\u7559\u72B6\u6001\u6587\u4EF6\u4E0D\u7B97\u8FD0\u884C\u5B9E\u4F8B\u3002\u5176\u4ED6\u540D\u79F0\u4E3A comi / comi.exe \u7684\u8FDB\u7A0B\u4EC5\u4F5C\u4E3A\u672A\u786E\u8BA4\u5019\u9009\uFF0C\u663E\u793A\u7CFB\u7EDF\u53EF\u8BFB\u53D6\u7684 TCP \u76D1\u542C\u7AEF\u53E3\uFF08\u53EF\u80FD\u5305\u542B\u5185\u90E8\u7BA1\u7406\u7AEF\u53E3\uFF09\uFF1B\u540C\u540D\u4E0D\u4EE3\u8868\u4E00\u5B9A\u662F Comigo\uFF0Cstop \u4E0D\u4F1A\u505C\u6B62\u8FD9\u7C7B\u5019\u9009\u3002\u652F\u6301 macOS\u3001Linux \u548C Windows\uFF0C\u53EF\u89C1\u8303\u56F4\u53D7\u7CFB\u7EDF\u6743\u9650\u9650\u5236\uFF1B\u65E0\u6CD5\u8BFB\u53D6\u547D\u4EE4\u884C\u65F6\u4E0D\u80FD\u6392\u9664\u5176\u4ED6\u4E34\u65F6\u547D\u4EE4\u3002macOS \u7684\u5019\u9009\u7AEF\u53E3\u67E5\u8BE2\u4F9D\u8D56 lsof\uFF0C\u975E CGO \u6784\u5EFA\u89E3\u6790\u542B\u7A7A\u683C\u7684\u53C2\u6570\u53CA\u76F8\u5BF9\u914D\u7F6E\u8DEF\u5F84\u6709\u5C40\u9650\u3002\u6B64\u547D\u4EE4\u7528\u4E8E CLI\uFF0C\u4E0D\u7528\u4E8E\u684C\u9762\u7248\u6216\u6258\u76D8\u7248\u3002","cli_start_timeout":"\u540E\u53F0\u542F\u52A8\u7B49\u5F85\u8D85\u65F6","cli_control_initialized":"\u8FDB\u7A0B\u7BA1\u7406\u901A\u9053\u5DF2\u521D\u59CB\u5316","cli_control_invalid_address":"\u65E0\u6548\u7684\u672C\u673A\u7BA1\u7406\u5730\u5740","cli_invalid_port":"\u65E0\u6548\u7684\u7AEF\u53E3\uFF1A%d","cli_stop_none":"\u6CA1\u6709\u627E\u5230\u9700\u8981\u505C\u6B62\u7684\u5339\u914D Comigo \u8FDB\u7A0B\u3002","cli_stop_select":"\u8BF7\u9009\u62E9\u8981\u505C\u6B62\u7684 Comigo \u8FDB\u7A0B\uFF1A","cli_stop_candidate":"PID %d\uFF0C\u7AEF\u53E3\uFF1A%s","cli_stop_all":"\u505C\u6B62\u4EE5\u4E0A\u6240\u6709\u8FDB\u7A0B","cli_stop_prompt":"\u8BF7\u8F93\u5165\u7F16\u53F7\uFF08Ctrl+C \u53D6\u6D88\uFF09\uFF1A","cli_stop_invalid_selection":"\u9009\u62E9\u65E0\u6548\uFF0C\u8BF7\u8F93\u5165\u5217\u8868\u4E2D\u7684\u7F16\u53F7\u3002","cli_stop_cancelled":"\u5DF2\u53D6\u6D88\u505C\u6B62\u64CD\u4F5C\uFF0C\u6CA1\u6709\u505C\u6B62\u4EFB\u4F55\u8FDB\u7A0B\u3002","cli_stopped":"\u5DF2\u505C\u6B62 Comigo\uFF08PID %d\uFF0C\u7AEF\u53E3\uFF1A%s\uFF09\u3002","cli_stop_failed":"\u505C\u6B62 Comigo \u5931\u8D25\uFF08PID %d\uFF0C\u7AEF\u53E3\uFF1A%s\uFF09\uFF1A%v","cli_stop_error":"\u65E0\u6CD5\u505C\u6B62 Comigo\uFF1A%v","cli_stop_unmanaged":"\u65E0\u6CD5\u8FDE\u63A5\u7ECF\u8FC7\u8BA4\u8BC1\u7684\u7BA1\u7406\u901A\u9053\uFF0C\u4E0D\u80FD\u5B89\u5168\u505C\u6B62\u6B64\u8FDB\u7A0B\u3002","epub_reader":"EPUB \u9605\u8BFB","epub_shelf":"\u4E66\u67B6","epub_open":"\u6253\u5F00\u5176\u4ED6 EPUB","epub_download":"\u4E0B\u8F7D\u539F\u59CB EPUB","epub_inherit":"\u8DDF\u968F\u4E3B\u9898","epub_direction":"\u7FFB\u9875\u65B9\u5411","epub_auto":"\u6309\u4E66\u7C4D\u8BBE\u7F6E","epub_ltr":"\u4ECE\u5DE6\u5230\u53F3","epub_rtl":"\u4ECE\u53F3\u5230\u5DE6","epub_fullscreen":"\u5207\u6362\u5168\u5C4F","epub_gestures":"\u70B9\u51FB\u5DE6\u53F3\u4E24\u4FA7\u7FFB\u9875\uFF0C\u70B9\u51FB\u4E2D\u592E\u6253\u5F00\u9605\u8BFB\u8BBE\u7F6E\u3002","epub_local_hint":"\u9009\u62E9\u6216\u62D6\u5165 EPUB\uFF0C\u652F\u6301\u7EAF\u6587\u5B57\u548C\u56FE\u6587\u6DF7\u6392\u3002\u6587\u4EF6\u4EC5\u5728\u6D4F\u89C8\u5668\u4E2D\u8BFB\u53D6\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u3002","epub_comic_reader":"\u6253\u5F00\u6F2B\u753B\u9605\u8BFB\u5668\uFF08ZIP / \u56FE\u7247 / PDF\uFF09","epub_contents":"\u76EE\u5F55","epub_font_size":"\u5B57\u53F7","epub_theme":"\u914D\u8272","epub_light":"\u660E\u4EAE","epub_sepia":"\u62A4\u773C","epub_dark":"\u591C\u95F4","epub_previous":"\u4E0A\u4E00\u9875","epub_next":"\u4E0B\u4E00\u9875","epub_position":"\u7B2C {{chapter}} / {{chapters}} \u7AE0 \xb7 {{page}} / {{pages}} \u9875","epub_chapter":"\u7B2C {{number}} \u7AE0","epub_loading":"\u6B63\u5728\u6253\u5F00 EPUB\u2026","epub_open_error":"\u65E0\u6CD5\u6253\u5F00 EPUB\u3002\u8BF7\u786E\u8BA4\u6587\u4EF6\u5B8C\u6574\u4E14\u672A\u52A0\u5BC6\u3002","epub_chapter_error":"\u65E0\u6CD5\u6253\u5F00\u6B64\u7AE0\u8282\uFF0C\u8BF7\u9009\u62E9\u5176\u4ED6\u7AE0\u8282\u6216\u91CD\u65B0\u6253\u5F00\u6587\u4EF6\u3002","epub_select_epub":"\u8BF7\u9009\u62E9 .epub \u6587\u4EF6\u3002","epub_storage_unavailable":"\u6D4F\u89C8\u5668\u4E0D\u5141\u8BB8\u4FDD\u5B58\u9605\u8BFB\u4F4D\u7F6E\uFF0C\u672C\u6B21\u4ECD\u53EF\u7EE7\u7EED\u9605\u8BFB\u3002","enable_single_instance":"\u542F\u7528\u5355\u5B9E\u4F8B\u6A21\u5F0F\uFF0C\u786E\u4FDD\u540C\u4E00\u65F6\u95F4\u53EA\u6709\u4E00\u4E2A\u7A0B\u5E8F\u5B9E\u4F8B\u8FD0\u884C","generate_meta_data":"\u751F\u6210\u5143\u6570\u636E","generate_meta_data_description":"\u751F\u6210\u4E66\u7C4D\u5143\u6570\u636E\u3002\u5F53\u524D\u672A\u751F\u6548\u3002","generate_metadata":"\u751F\u6210\u4E66\u7C4D\u5143\u6570\u636E","log_another_instance_running":"\u53E6\u4E00\u4E2A\u5B9E\u4F8B\u6B63\u5728\u8FD0\u884C\uFF0C\u6B63\u5728\u5411\u5176\u53D1\u9001\u53C2\u6570...","log_cache_hit_disk":"\u4ECE\u78C1\u76D8\u7F13\u5B58\u547D\u4E2D: %s","log_cache_mkdir_failed":"\u521B\u5EFA\u7F13\u5B58\u76EE\u5F55\u5931\u8D25: %v","log_cache_write_disk_failed":"\u5199\u5165\u78C1\u76D8\u7F13\u5B58\u5931\u8D25: %v","log_cached_to_disk":"\u5DF2\u7F13\u5B58\u5230\u78C1\u76D8: %s -> %s","log_error_closing_listener":"\u5173\u95ED\u76D1\u542C\u5668\u9519\u8BEF: %v","log_failed_to_accept_connection":"\u63A5\u53D7\u8FDE\u63A5\u5931\u8D25: %v","log_failed_to_add_store_url":"\u4ECE\u914D\u7F6E\u6DFB\u52A0\u4E66\u5E93URL\u5931\u8D25: %s","log_failed_to_decode_message":"\u89E3\u7801\u6D88\u606F\u5931\u8D25: %v","log_failed_to_handle_new_args":"\u5904\u7406\u65B0\u53C2\u6570\u5931\u8D25: %v","log_failed_to_read_response":"\u8BFB\u53D6\u54CD\u5E94\u5931\u8D25\uFF0C\u4F46\u6D88\u606F\u53EF\u80FD\u5DF2\u53D1\u9001: %v","log_received_and_processed_new_args":"\u5DF2\u63A5\u6536\u5E76\u5904\u7406\u65B0\u53C2\u6570: %v","log_scheduler_interval_zero_no_scheduled_scan":"\u626B\u63CF\u95F4\u9694\u4E3A 0\uFF0C\u4E0D\u81EA\u52A8\u626B\u63CF","log_single_instance_server_started":"\u5355\u5B9E\u4F8B\u670D\u52A1\u5668\u5DF2\u542F\u52A8: %s","log_successfully_sent_args":"\u6210\u529F\u53D1\u9001\u53C2\u6570\u5230\u73B0\u6709\u5B9E\u4F8B: %v","log_warning_failed_to_set_socket_permissions":"\u8B66\u544A: \u8BBE\u7F6E\u5957\u63A5\u5B57\u6743\u9650\u5931\u8D25: %v","random_theme":"\u5F3A\u5236\u524D\u7AEF\u4F7F\u7528\u968F\u673A\u6A21\u677F","print_all_ip":"\u6253\u5370\u6240\u6709\u53EF\u7528\u7F51\u5361ip","support_file_type":"\u652F\u6301\u7684\u538B\u7F29\u5305","support_file_type_description":"\u626B\u63CF\u6587\u4EF6\u65F6\uFF0C\u7528\u4E8E\u51B3\u5B9A\u8DF3\u8FC7\uFF0C\u8FD8\u662F\u7B97\u4F5C\u4E66\u7C4D\u5904\u7406\u7684\u6587\u4EF6\u540E\u7F00","wails_delete_file_confirm_button_android":"\u5220\u9664\u6587\u4EF6","wails_delete_file_confirm_message_android":"\u786E\u5B9A\u8981\u5220\u9664\u6B64\u4E66\u7C4D\u7684\u6E90\u6587\u4EF6\u5417\uFF1FAndroid \u6CA1\u6709\u7CFB\u7EDF\u5783\u573E\u6876\uFF0C\u6B64\u64CD\u4F5C\u4F1A\u76F4\u63A5\u5220\u9664\u3002\\n\\n%s","wails_delete_file_success_android":"\u5DF2\u5220\u9664\u6E90\u6587\u4EF6","wails_android_directory_picker_unsupported":"Android \u7248\u6682\u4E0D\u652F\u6301\u9009\u62E9\u6587\u4EF6\u5939\u3002\u53EF\u4EE5\u586B\u5199\u8FDC\u7A0B\u4E66\u5E93\u5730\u5740\uFF0C\u6216\u5148\u7528\u4E0A\u4F20\u9875\u5BFC\u5165\u6587\u4EF6\u3002","tray_panel_nav_home":"\u6982\u89C8","tray_panel_nav_status":"\u72B6\u6001","tray_panel_nav_service":"\u670D\u52A1","tray_panel_nav_config":"\u8BBE\u7F6E","tray_panel_reading":"\u9605\u8BFB\u5730\u5740","tray_panel_qr":"\u4E8C\u7EF4\u7801","tray_panel_open":"\u6253\u5F00\u6D4F\u89C8\u5668","tray_panel_copy":"\u590D\u5236\u9605\u8BFB\u5730\u5740","tray_panel_refresh":"\u5237\u65B0","tray_panel_server_status":"\u670D\u52A1\u72B6\u6001","tray_panel_running":"\u8FD0\u884C\u4E2D","tray_panel_version":"\u7248\u672C","tray_panel_books":"\u4E66\u7C4D","tray_panel_online_users":"\u5728\u7EBF\u7528\u6237","tray_panel_connections":"\u8FDE\u63A5\u6570","tray_panel_received":"\u63A5\u6536","tray_panel_sent":"\u53D1\u9001","tray_panel_total":"\u672C\u6B21\u8FD0\u884C\u603B\u6D41\u91CF","tray_panel_traffic_note":"\u672C\u6B21\u8FDB\u7A0B HTTP \u6B63\u6587\u6D41\u91CF\uFF1B\u8FDB\u7A0B\u91CD\u542F\u5F52\u96F6\uFF0C\u901F\u5EA6\u4E3A\u6700\u8FD1 5 \u79D2\u5747\u503C\u3002","tray_panel_external_access":"\u5C40\u57DF\u7F51\u5171\u4EAB","tray_panel_external_note":"\u5F00\u542F\u540E\u5C40\u57DF\u7F51\u8BBE\u5907\u53EF\u8BBF\u95EE\uFF1B\u5173\u95ED\u540E\u4EC5\u672C\u673A\u53EF\u8BBF\u95EE\u3002","tray_panel_listen_address":"\u7ED1\u5B9A\u5730\u5740","tray_panel_config_file":"Comigo \u914D\u7F6E\u6587\u4EF6","tray_panel_config_memory":"\u4EC5\u5185\u5B58\u914D\u7F6E","tray_panel_config_missing":"\u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u5DF2\u52A0\u8F7D\u914D\u7F6E\u4ECD\u4FDD\u7559\u5728\u5185\u5B58\u4E2D\u3002","tray_panel_manage_config":"\u7BA1\u7406\u8BBE\u7F6E","tray_panel_github":"GitHub \u9879\u76EE","tray_panel_website":"\u5B98\u7F51\uFF08\u4E2D\u56FD\u5927\u9646\u63A8\u8350\uFF09","tray_panel_error":"\u64CD\u4F5C\u5931\u8D25","tray_panel_done":"\u5DF2\u5B8C\u6210","tray_panel_language":"\u8BED\u8A00","tray_panel_libraries":"\u4E66\u5E93","tray_panel_show_reader":"\u6253\u5F00\u9605\u8BFB\u5668","tray_panel_rescan":"\u91CD\u65B0\u626B\u63CF\u4E66\u5E93","tray_panel_config_directory":"\u6253\u5F00\u914D\u7F6E\u76EE\u5F55","tray_panel_close":"\u5173\u95ED\u9762\u677F","tray_panel_auto":"\u8DDF\u968F\u7CFB\u7EDF","tray_unavailable":"\u5F53\u524D\u684C\u9762\u6CA1\u6709\u7CFB\u7EDF\u6258\u76D8\u5BBF\u4E3B\u3002\u8BF7\u542F\u7528 StatusNotifier/AppIndicator \u652F\u6301\uFF0C\u6216\u4F7F\u7528 CLI \u7248\u3002","err_book_id_conflict":"\u4E66\u7C4D ID %s \u5DF2\u88AB\u53E6\u4E00\u4E66\u7C4D\u5360\u7528\uFF0C\u62D2\u7EDD\u8986\u76D6\u3002","err_book_id_exhausted":"\u65E0\u6CD5\u5206\u914D\u552F\u4E00\u7684\u4E66\u7C4D ID\u3002","cleanup_title":"\u6E05\u7406\u65E0\u6548\u6570\u636E","cleanup_busy":"\u6B63\u5728\u68C0\u67E5\u6216\u6E05\u7406\u2026","cleanup_description":"\u9884\u89C8\u5E76\u6E05\u7406\u5931\u6548\u7684\u7D22\u5F15\u3001\u5C01\u9762\u3001\u56FE\u7247 data \u548C\u8FDC\u7A0B\u6587\u4EF6\u7F13\u5B58\u3002","cleanup_scope":"\u4EC5\u5220\u9664\u5931\u6548\u7D22\u5F15\u53CA\u5176\u5173\u8054\u9605\u8BFB\u8BB0\u5F55\u3001\u65E0\u4E3B\u7F13\u5B58\u548C\u8FC7\u671F\u626B\u63CF\u5931\u8D25\u8BB0\u5F55\uFF0C\u4E0D\u5220\u9664\u4E66\u7C4D\u539F\u6587\u4EF6\u3002\u4ECD\u53EF\u6062\u590D\u7684\u65E7\u7D22\u5F15\u548C\u79BB\u7EBF\u4E66\u5E93\u6570\u636E\u4F1A\u4FDD\u7559\uFF1B\u8FDC\u7A0B\u4E66\u7C4D\u662F\u5426\u5DF2\u5220\u9664\uFF0C\u8BF7\u5148\u91CD\u65B0\u626B\u63CF\u3002\u7A7A\u95F4\u4F30\u7B97\u53EA\u7EDF\u8BA1\u6587\u4EF6\uFF0C\u4E0D\u5305\u542B\u6570\u636E\u5E93\u6587\u4EF6\u6536\u7F29\u3002","cleanup_files":"\u7F13\u5B58\uFF0F\u7D22\u5F15\u6587\u4EF6","cleanup_bytes":"\u9884\u8BA1\u91CA\u653E\u6587\u4EF6\u7A7A\u95F4","cleanup_books":"\u5931\u6548\u4E66\u7C4D\uFF0F\u4E66\u7EC4\u8BB0\u5F55","cleanup_pages":"\u5173\u8054\u6216\u65E0\u4E3B\u9875\u9762\u8BB0\u5F55","cleanup_bookmarks":"\u5173\u8054\u6216\u65E0\u4E3B\u4E66\u7B7E\u8BB0\u5F55","cleanup_failures":"\u5931\u6548\u626B\u63CF\u8BB0\u5F55","cleanup_skipped":"\u5DF2\u8DF3\u8FC7 {{count}} \u9879\u65E0\u6CD5\u786E\u5B9A\u5B89\u5168\u6027\u7684\u68C0\u67E5\uFF08\u79BB\u7EBF\u3001\u8F6F\u94FE\u63A5\u3001\u8DEF\u5F84\u91CD\u53E0\u6216\u7D22\u5F15\u4E0D\u5B8C\u6574\uFF09\uFF0C\u76F8\u5173\u6570\u636E\u4E88\u4EE5\u4FDD\u7559\u3002","cleanup_samples":"\u5F85\u6E05\u7406\u7B80\u4ECB\uFF08\u6700\u591A\u5C55\u793A 20 \u9879\uFF09","cleanup_empty":"\u6CA1\u6709\u53D1\u73B0\u53EF\u6E05\u7406\u7684\u65E0\u6548\u6570\u636E\u3002","cleanup_confirm":"\u786E\u8BA4\u6E05\u7406","cleanup_changed":"\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5173\u95ED\u5F39\u7A97\u5E76\u91CD\u65B0\u9884\u89C8\u540E\u518D\u6E05\u7406\u3002","cleanup_failed":"\u68C0\u67E5\u6216\u6E05\u7406\u5931\u8D25\uFF0C\u90E8\u5206\u9879\u76EE\u53EF\u80FD\u5DF2\u6E05\u7406\uFF0C\u8BF7\u91CD\u65B0\u9884\u89C8\u540E\u91CD\u8BD5\u3002","cleanup_done":"\u6E05\u7406\u5B8C\u6210\uFF1A{{files}} \u4E2A\u6587\u4EF6\uFF08{{bytes}}\uFF09\u3001{{books}} \u6761\u4E66\u7C4D\uFF0F\u4E66\u7EC4\u8BB0\u5F55\u3001{{records}} \u6761\u9875\u9762\uFF0F\u4E66\u7B7E\uFF0F\u626B\u63CF\u8BB0\u5F55\u3002","log_cleanup_sqlite_reclaim_failed":"\u6570\u636E\u6E05\u7406\u5DF2\u5B8C\u6210\uFF0C\u4F46 SQLite \u7A7A\u95F4\u56DE\u6536\u672A\u5B8C\u6210\uFF1A%v"}');


var $766bbbb9d0bcb774$exports = {};
$766bbbb9d0bcb774$exports = JSON.parse('{"404notfound":"404 \u30DA\u30FC\u30B8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","add":"\u8FFD\u52A0","add_bookmark":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u8FFD\u52A0","admin_account_setup":"\u7BA1\u7406\u8005\u30A2\u30AB\u30A6\u30F3\u30C8\u3068\u30D1\u30B9\u30EF\u30FC\u30C9","admin_account_setup_description":"\u3053\u3053\u3067\u7BA1\u7406\u8005\u30A2\u30AB\u30A6\u30F3\u30C8\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8A2D\u5B9A\u3067\u304D\u307E\u3059\u3002\u30E6\u30FC\u30B6\u30FC\u540D\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u4E21\u65B9\u3092\u8A2D\u5B9A\u3059\u308B\u3068\u30ED\u30B0\u30A4\u30F3\u4FDD\u8B77\u304C\u81EA\u52D5\u7684\u306B\u6709\u52B9\u306B\u306A\u308A\u3001\u8A8D\u8A3C\u95A2\u9023\u306E\u5909\u66F4\u5F8C\u306F\u518D\u30ED\u30B0\u30A4\u30F3\u304C\u5FC5\u8981\u3067\u3059\u3002","already_first_book":"\u6700\u521D\u306E\u672C\u3067\u3059","already_last_book":"\u6700\u5F8C\u306E\u672C\u3067\u3059","audio":"\u30AA\u30FC\u30C7\u30A3\u30AA","auto_align":"\u81EA\u52D5\u753B\u9762\u6574\u5217","auto_bookmark":"\u81EA\u52D5\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF","auto_crop":"\u30A8\u30C3\u30B8\u30C8\u30EA\u30DF\u30F3\u30B0","auto_crop_num":"\u30C8\u30EA\u30DF\u30F3\u30B0\u95BE\u5024: ","auto_flip_interval":"\u9593\u9694:","auto_flip_pause_flip":"\u81EA\u52D5\u3081\u304F\u308A\u3092\u4E00\u6642\u505C\u6B62","auto_flip_pause_scroll":"\u81EA\u52D5\u30B9\u30AF\u30ED\u30FC\u30EB\u3092\u4E00\u6642\u505C\u6B62","auto_flip_seconds":"\u79D2","auto_flip_start_flip":"\u81EA\u52D5\u3081\u304F\u308A\u3092\u958B\u59CB","auto_flip_start_scroll":"\u81EA\u52D5\u30B9\u30AF\u30ED\u30FC\u30EB\u3092\u958B\u59CB","auto_hide_toolbar":"\u30C4\u30FC\u30EB\u30D0\u30FC\u975E\u8868\u793A","auto_https_cert":"Let\'s Encrypt \u3067\u8A3C\u660E\u66F8\u3092\u53D6\u5F97\u3002\u6709\u52B9\u306A\u30C9\u30E1\u30A4\u30F3\u3001\u5916\u90E8\u63A5\u7D9A\u3068443\u756A\u30DD\u30FC\u30C8\u306E\u6A29\u9650\u304C\u5FC5\u8981","BasePath":"\u30EA\u30D0\u30FC\u30B9\u30D7\u30ED\u30AD\u30B7\u306E\u30D9\u30FC\u30B9\u30D1\u30B9","BasePath_Description":"\u30EA\u30D0\u30FC\u30B9\u30D7\u30ED\u30AD\u30B7\u7528\u306E\u30D9\u30FC\u30B9\u30D1\u30B9\u3067\u3059\u3002\u4F8B: /some/path\u3002\u7A7A\u6B04\u306E\u5834\u5408\u306F / \u3067\u63D0\u4F9B\u3057\u307E\u3059\u3002\u5909\u66F4\u5F8C\u306F\u30B5\u30FC\u30D3\u30B9\u3092\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002","base_path":"\u30EA\u30D0\u30FC\u30B9\u30D7\u30ED\u30AD\u30B7\u306E\u30D9\u30FC\u30B9\u30D1\u30B9","base_path_description":"\u30EA\u30D0\u30FC\u30B9\u30D7\u30ED\u30AD\u30B7\u7528\u306E\u30D9\u30FC\u30B9\u30D1\u30B9\u3067\u3059\u3002\u4F8B: /some/path\u3002\u7A7A\u6B04\u306E\u5834\u5408\u306F / \u3067\u63D0\u4F9B\u3057\u307E\u3059\u3002\u5909\u66F4\u5F8C\u306F\u30B5\u30FC\u30D3\u30B9\u3092\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002","auto_play_next":"\u6B21\u3092\u81EA\u52D5\u518D\u751F","auto_rescan_disabled_hint":"\u81EA\u52D5\u518D\u30B9\u30AD\u30E3\u30F3\u304C\u7121\u52B9\u306B\u306A\u308A\u307E\u3057\u305F","auto_rescan_enabled_hint":"\u81EA\u52D5\u518D\u30B9\u30AD\u30E3\u30F3\u304C\u6709\u52B9\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u30B7\u30B9\u30C6\u30E0\u306F\u5B9A\u671F\u7684\u306B\u66F8\u5EAB\u3092\u30B9\u30AD\u30E3\u30F3\u3057\u307E\u3059","auto_rescan_interval_minutes":"\u81EA\u52D5\u518D\u30B9\u30AD\u30E3\u30F3\u9593\u9694\uFF08\u5206\uFF09\u30020 \u3067\u7121\u52B9","auto_rescan_interval_minutes_desc":"\u5206\u5358\u4F4D\u30020\u3092\u6307\u5B9A\u3059\u308B\u3068\u81EA\u52D5\u30B9\u30AD\u30E3\u30F3\u3092\u7121\u52B9\u306B\u3057\u307E\u3059","auto_rescan_started":"\u81EA\u52D5\u518D\u30B9\u30AD\u30E3\u30F3\u304C\u958B\u59CB\u3055\u308C\u307E\u3057\u305F\u3002\u9593\u9694: %d \u5206","auto_rescan_stopped":"\u81EA\u52D5\u518D\u30B9\u30AD\u30E3\u30F3\u304C\u505C\u6B62\u3057\u307E\u3057\u305F","auto_scroll_distance":"\u30B9\u30AF\u30ED\u30FC\u30EB\u8DDD\u96E2:","auto_tls_disabled_custom_cert_set":"\u30AB\u30B9\u30BF\u30E0\u8A3C\u660E\u66F8\u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u308B\u305F\u3081\u3001Auto TLS \u3092\u7121\u52B9\u5316\u3057\u307E\u3057\u305F\u3002","auto_tls_disabled_invalid_domain":"Auto TLS \u3092\u52D5\u4F5C\u3055\u305B\u308B\u306B\u306F\u6709\u52B9\u306A\u30C9\u30E1\u30A4\u30F3\u304C\u5FC5\u8981\u3067\u3059\u3002Auto TLS \u3092\u7121\u52B9\u5316\u3057\u307E\u3057\u305F\u3002","auto_tls_disabled_lan_access_off":"LAN \u30A2\u30AF\u30BB\u30B9\u304C\u7121\u52B9\u306E\u305F\u3081\u3001Auto TLS \u3092\u7121\u52B9\u5316\u3057\u307E\u3057\u305F\u3002","back_button":"\u623B\u308B\u30DC\u30BF\u30F3","bookmark_added":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F","bookmark_deleted":"\u524A\u9664\u3057\u307E\u3057\u305F","bookmark_deleted_successfully":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u524A\u9664\u3057\u307E\u3057\u305F","bookmark_exists":"\u3053\u306E\u30DA\u30FC\u30B8\u306B\u306F\u3059\u3067\u306B\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u304C\u3042\u308A\u307E\u3059","bookmark_updated_successfully":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F","browser_not_support_audio":"\u304A\u4F7F\u3044\u306E\u30D6\u30E9\u30A6\u30B6\u306F\u30AA\u30FC\u30C7\u30A3\u30AA\u518D\u751F\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093","browser_not_support_video":"\u304A\u4F7F\u3044\u306E\u30D6\u30E9\u30A6\u30B6\u306F\u30D3\u30C7\u30AA\u518D\u751F\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093","cache_dir":"\u30ED\u30FC\u30AB\u30EB\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u5834\u6240","cache_dir_description":"\u753B\u50CF\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u4FDD\u5B58\u5148\u3002\u81EA\u52D5\u4F5C\u6210\u3057\u3001\u7A7A\u306A\u3089\u30B7\u30B9\u30C6\u30E0\u306E\u4E00\u6642\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002\u4F5C\u6210\u5931\u6557\u6642\u306F\u5909\u66F4\u3092\u4FDD\u5B58\u3057\u307E\u305B\u3093\u3002","cache_file_clean":"\u7D42\u4E86\u6642\u306B\u73FE\u5728\u306E\u30E9\u30A4\u30D6\u30E9\u30EA\u306E\u753B\u50CF\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u524A\u9664\u3002\u4ED6\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u4FDD\u6301","cache_file_dir":"\u753B\u50CF\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u4FDD\u5B58\u5148\u3002\u81EA\u52D5\u4F5C\u6210\u3057\u3001\u7A7A\u306A\u3089\u30B7\u30B9\u30C6\u30E0\u306E\u4E00\u6642\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u4F7F\u7528","cache_file_enable":"\u30A6\u30A7\u30D6\u753B\u50CF\u306E\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u6709\u52B9\u306B\u3059\u308B\u304B\uFF08\u518D\u8AAD\u8FBC\u307F\u3092\u9AD8\u901F\u5316\u3057\u307E\u3059\u304CHDD\u5BB9\u91CF\u3092\u6D88\u8CBB\u3057\u307E\u3059\uFF09","cancel":"\u30AD\u30E3\u30F3\u30BB\u30EB","cannot_listen":"Web\u30B5\u30FC\u30D0\u30FC\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093","check_image_completed":"\u89E3\u50CF\u5EA6\u89E3\u6790\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F","check_image_error":"\u89E3\u50CF\u5EA6\u89E3\u6790\u30A8\u30E9\u30FC\uFF1A","check_image_start":"\u753B\u50CF\u306E\u89E3\u6790\u3092\u958B\u59CB\u3057\u307E\u3059","check_port_error":"\u30DD\u30FC\u30C8\u691C\u77E5\u30A8\u30E9\u30FC\uFF1A%v","clear_cache_exit":"\u7D42\u4E86\u6642\u306B\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7","clear_cache_exit_description":"\u7D42\u4E86\u6642\u306B\u73FE\u5728\u306E\u672C\u306E\u753B\u50CF\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u524A\u9664\u3057\u3001\u4ED6\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u4FDD\u6301\u3057\u307E\u3059\u3002","clear_temp_file_completed":"\u30AD\u30E3\u30C3\u30B7\u30E5\u30D5\u30A9\u30EB\u30C0\u30FC\u306E\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7\u306B\u6210\u529F\u3057\u307E\u3057\u305F\uFF1A","client_count":"\u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u6570","comic_mode":"\u30B3\u30DF\u30C3\u30AF(\u5DE6\u5411\u304D)","comigo_example":"  comi book.zip\\n\\n\u30DD\u30FC\u30C8\u3092\u8A2D\u5B9A\u3057\u307E\u3059\uFF08\u30C7\u30D5\u30A9\u30EB\u30C8\u306F1234\uFF09\uFF1A\\n  comi -p 2345 book.zip\\n\\n\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u304B\u305A\u306B\uFF08Windows\uFF09\uFF1A\\n  comi -o=false book.zip\\n\\n\u8907\u6570\u306E\u30D1\u30E9\u30E1\u30FC\u30BF\uFF1A\\n  comi -p 2345  --host example.com test.zip\\n","comigo_use":"comi","comigo_xyz_cli_install_cn_desc":"\u4E2D\u56FD\u5927\u9678\u30E6\u30FC\u30B6\u30FC\u306B\u304A\u3059\u3059\u3081\uFF1A","comigo_xyz_cli_install_copied":"\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F","comigo_xyz_cli_install_copy":"\u30B3\u30D4\u30FC","comigo_xyz_cli_install_title":"\u30EF\u30F3\u30AF\u30EA\u30C3\u30AF CLI \u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\uFF1A","comigo_xyz_description":"\u3059\u3079\u3066\u306E\u30C7\u30D0\u30A4\u30B9\u3067\u6F2B\u753B\u3092\u8AAD\u3080 - \uFF30\uFF23\u3067\u3082\u30B9\u30DE\u30FC\u30C8\u30D5\u30A9\u30F3\u3067\u3082\u3002","comigo_xyz_docker_deploy_title":"Docker\u3067\u30C7\u30D7\u30ED\u30A4\uFF1A","comigo_xyz_download":"\u2B07\uFE0F \u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","comigo_xyz_macos_damaged_tip_body":"macOS \u304C\u300C\u58CA\u308C\u3066\u3044\u308B\u305F\u3081\u958B\u3051\u307E\u305B\u3093\u3002\u30B4\u30DF\u7BB1\u306B\u5165\u308C\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u300D\u3068\u8868\u793A\u3059\u308B\u5834\u5408\u3001\u901A\u5E38\u306F\u30D5\u30A1\u30A4\u30EB\u81EA\u4F53\u304C\u58CA\u308C\u3066\u3044\u308B\u308F\u3051\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u30A2\u30D7\u30EA\u3092 Applications \u30D5\u30A9\u30EB\u30C0\u306B\u79FB\u52D5\u3057\u3066\u304B\u3089\u5B9F\u884C\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A","comigo_xyz_macos_damaged_tip_title":"macOS \u30A2\u30D7\u30EA\u7834\u640D\u8B66\u544A\u306B\u3064\u3044\u3066","comigo_xyz_feature_cross_platform":"\uD83C\uDF10 \u30AF\u30ED\u30B9\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0","comigo_xyz_feature_cross_platform_desc":"Linux\u3001Windows\u3001Mac OS \u306E\u30AA\u30DA\u30EC\u30FC\u30C6\u30A3\u30F3\u30B0\u30B7\u30B9\u30C6\u30E0\u3092\u30B5\u30DD\u30FC\u30C8","comigo_xyz_feature_download":"\uD83D\uDCE5 \u67D4\u8EDF\u306A\u4F7F\u3044\u65B9","comigo_xyz_feature_download_desc":"\u30EA\u30E2\u30FC\u30C8 Comigo \u66F8\u5EAB\u3001\u753B\u50CF\u30D5\u30A9\u30EB\u30C0\u306E\u4E00\u62EC\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3001EPUB \u5909\u63DB\u306B\u5BFE\u5FDC","comigo_xyz_feature_format":"\uD83D\uDCDA \u8907\u6570\u30D5\u30A9\u30FC\u30DE\u30C3\u30C8\u5BFE\u5FDC","comigo_xyz_feature_format_desc":"ZIP\u3001RAR\u3001CBZ\u3001EPUB\u3001PDF \u306A\u3069\u3001\u3055\u307E\u3056\u307E\u306A\u30B3\u30DF\u30C3\u30AF\u30D5\u30A9\u30FC\u30DE\u30C3\u30C8\u3092\u30B5\u30DD\u30FC\u30C8","comigo_xyz_feature_history":"\uD83D\uDCDC \u95B2\u89A7\u5C65\u6B74","comigo_xyz_feature_history_desc":"\u95B2\u89A7\u5C65\u6B74\u3092\u81EA\u52D5\u8A18\u9332\u3001\u7D9A\u304D\u304B\u3089\u8AAD\u3081\u308B","comigo_xyz_feature_media":"\uD83C\uDFAC \u30E1\u30C7\u30A3\u30A2\u518D\u751F","comigo_xyz_feature_media_desc":"\u5185\u8535\u30AA\u30FC\u30C7\u30A3\u30AA\u30FB\u30D3\u30C7\u30AA\u30D7\u30EC\u30FC\u30E4\u30FC","comigo_xyz_feature_plugin":"\uD83D\uDD0C \u30D7\u30E9\u30B0\u30A4\u30F3\u30B7\u30B9\u30C6\u30E0","comigo_xyz_feature_plugin_desc":"\u81EA\u52D5\u30DA\u30FC\u30B8\u3081\u304F\u308A\u3001\u6642\u8A08\u306A\u3069\u306E\u30D7\u30E9\u30B0\u30A4\u30F3\u306B\u5BFE\u5FDC\u3001\u30AB\u30B9\u30BF\u30E0\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u62E1\u5F35\u3082\u53EF\u80FD","comigo_xyz_feature_reading_modes":"\uD83D\uDD04 \u8907\u6570\u306E\u8AAD\u66F8\u30E2\u30FC\u30C9","comigo_xyz_feature_reading_modes_desc":"\u30DA\u30FC\u30B8\u3081\u304F\u308A\u8AAD\u66F8\u3068\u30B9\u30AF\u30ED\u30FC\u30EB\u8AAD\u66F8\u306B\u5BFE\u5FDC\u3057\u3001\u3055\u307E\u3056\u307E\u306A\u8AAD\u66F8\u7FD2\u6163\u306B\u5BFE\u5FDC","comigo_xyz_feature_responsive":"\uD83D\uDCF1 \u30EC\u30B9\u30DD\u30F3\u30B7\u30D6\u30C7\u30B6\u30A4\u30F3","comigo_xyz_feature_responsive_desc":"\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u3068\u30E2\u30D0\u30A4\u30EB\u30C7\u30D0\u30A4\u30B9\u306B\u5BFE\u5FDC","comigo_xyz_feature_security":"\uD83D\uDD12 \u5B89\u5168\u3067\u4FE1\u983C\u6027\u304C\u9AD8\u3044","comigo_xyz_feature_security_desc":"HTTPS \u3068\u30E6\u30FC\u30B6\u30FC\u8A8D\u8A3C\u3092\u30B5\u30DD\u30FC\u30C8\u3057\u3001Tailscale \u30EA\u30E2\u30FC\u30C8\u30A2\u30AF\u30BB\u30B9\u3092\u5185\u8535","comigo_xyz_github_button":"GitHub \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B\u30A2\u30AF\u30BB\u30B9","comigo_xyz_no_install_title":"\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3059\u3089\u4E0D\u8981\u3067\u3059\uFF1A","comigo_xyz_quick_start":"\u30AF\u30A4\u30C3\u30AF\u30B9\u30BF\u30FC\u30C8","comigo_xyz_quick_start_step1":"Comigo \u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u3066\u5B9F\u884C","comigo_xyz_quick_start_step2":"\u8A2D\u5B9A\u3067\u30E9\u30A4\u30D6\u30E9\u30EA\u30D1\u30B9\u3092\u69CB\u6210","comigo_xyz_quick_start_step3":"\u8AAD\u66F8\u4F53\u9A13\u3092\u304A\u697D\u3057\u307F\u304F\u3060\u3055\u3044\uFF01","comigo_xyz_subtitle":"\u3069\u3053\u3067\u3082\u4F7F\u3048\u308B\u30B3\u30DF\u30C3\u30AF\u30FB\u30DE\u30F3\u30AC\u30EA\u30FC\u30C0\u30FC\u3002","comigo_xyz_download_tray":"\u30C8\u30EC\u30A4\u7248 {{arch}}","comigo_xyz_download_desktop":"\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u7248 {{arch}}","comigo_xyz_download_cli":"\u30B3\u30DE\u30F3\u30C9\u30E9\u30A4\u30F3\u7248 {{arch}}","comigo_xyz_download_deb":"Debian/Ubuntu {{arch}}","comigo_xyz_try_offline_or_add_pwa":"\uD83D\uDCF4 \u30AA\u30D5\u30E9\u30A4\u30F3\u30E2\u30FC\u30C9/PWA\u30A2\u30D7\u30EA","completed_and_load_full":"\u6700\u5F8C\u306E\u30DA\u30FC\u30B8\u307E\u3067\u8AAD\u307E\u308C\u307E\u3057\u305F\u3002\u4E0B\u306E\u30DC\u30BF\u30F3\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u5168\u30DA\u30FC\u30B8\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u3002","completed_extract":"\u89E3\u51CD\u7D42\u4E86","compress_image":"\u753B\u50CF\u5727\u7E2E","config":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u306E\u6307\u5B9A","config_manager":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u7BA1\u7406","config_manager_description":"Save\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u3001\u73FE\u5728\u306E\u8A2D\u5B9A\u304C\u30B5\u30FC\u30D0\u30FC\u306B\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3055\u308C\u3001\u65E2\u5B58\u306E\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u4E0A\u66F8\u304D\u3055\u308C\u307E\u3059\u3002","config_storage_location_prompt":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u306E\u4FDD\u5B58\u5834\u6240\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044:","confirm":"\u78BA\u8A8D","confirm_delete_bookmark":"\u3053\u306E\u95B2\u89A7\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F","confirm_delete_store":"\u66F8\u5EAB\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F\u3053\u308C\u306B\u3088\u308A\u3001\u3053\u306E\u66F8\u5EAB\u306E\u3059\u3079\u3066\u306E\u66F8\u7C4D\u30C7\u30FC\u30BF\u3082\u524A\u9664\u3055\u308C\u307E\u3059","confirm_logout":"\u30ED\u30B0\u30A2\u30A6\u30C8\u3057\u3066\u3082\u3088\u308D\u3057\u3044\u3067\u3059\u304B\uFF1F","confirm_reset_settings":"\u30ED\u30FC\u30AB\u30EB\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8\u3057\u3066\u3082\u3088\u308D\u3057\u3044\u3067\u3059\u304B\uFF1F","connected":"\u63A5\u7D9A\u6E08\u307F","connection_status":"\u63A5\u7D9A\u72B6\u6CC1","content_empty_please_enter_before_submit":"\u5185\u5BB9\u304C\u7A7A\u3067\u3059\u3002\u5165\u529B\u3057\u3066\u304B\u3089\u9001\u4FE1\u3057\u3066\u304F\u3060\u3055\u3044\u3002","context_menu_open_with_comigo":"Comigo\u3067\u958B\u304F","continue_reading":"\u7D9A\u304D\u3092\u8AAD\u3080","create_desktop_shortcut":"\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u306B\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8\u3092\u4F5C\u6210","ctrl_c_hint":"CTRL-C\u3092\u62BC\u3057\u3066\u7D42\u4E86\u3057\u307E\u3059","current_dir_scope":"\u4ECA\u306E\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3067\u5B9F\u884C\u3057\u305F\u5834\u5408\uFF08\u30ED\u30FC\u30AB\u30EB\u9069\u7528\uFF09","current_password":"\u73FE\u5728\u306E\u30D1\u30B9\u30EF\u30FC\u30C9","err_current_password_incorrect":"\u73FE\u5728\u306E\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093","current_user_scope":"\u30ED\u30B0\u30A4\u30F3\u30E6\u30FC\u30B6\u30FC\u306B\u5BFE\u3057\u3066\u6709\u52B9\uFF08\u30B0\u30ED\u30FC\u30D0\u30EB\u9069\u7528\uFF09","debug":"\u30C7\u30D0\u30C3\u30B0\u30E2\u30FC\u30C9\u3092\u30AA\u30F3\u306B\u3059\u308B","debug_description":"Debug\u3092\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u3088\u308A\u591A\u304F\u306E\u30C7\u30D0\u30C3\u30B0\u60C5\u5831\u304C\u51FA\u529B\u3055\u308C\u3001\u672A\u5B8C\u6210\u306E\u96A0\u3057\u6A5F\u80FD\u306B\u95A2\u3059\u308B\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002","debug_mode":"\u30C7\u30D0\u30C3\u30B0\u30E2\u30FC\u30C9","default_prompt_message":"\u30C7\u30D5\u30A9\u30EB\u30C8\u306E\u30E1\u30C3\u30BB\u30FC\u30B8","delete":"\u524A\u9664","delete_config_success":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002","delete_record":"\u524A\u9664","delete_store":"\u66F8\u5EAB\u524A\u9664","delete_store_success":"\u66F8\u5EAB\u304C\u6B63\u5E38\u306B\u524A\u9664\u3055\u308C\u307E\u3057\u305F","disable":"\u7121\u52B9","disable_lan":"LAN\u5171\u6709\u3092\u7121\u52B9\u306B\u3059\u308B","disable_lan_description":"\u3053\u306E\u30DE\u30B7\u30F3\u3060\u3051\u3067\u8AAD\u3080\u3001\u5916\u90E8\u306B\u306F\u5171\u6709\u3057\u307E\u305B\u3093\u3002","double_page_mode":"\u30C0\u30D6\u30EB\u30DA\u30FC\u30B8","double_page_width":"\u898B\u958B\u304D\u30DA\u30FC\u30B8\u5E45:","download":"\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","download_as_epub":"EPUB\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","download_as_zip":"ZIP\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","download_portable_web_file":"HTML\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","download_raw_archive":"\u30D5\u30A1\u30A4\u30EB\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","drag_or_click_to_upload":"\u3053\u3053\u306B\u30D5\u30A1\u30A4\u30EB\u3092\u30C9\u30E9\u30C3\u30B0\uFF06\u30C9\u30ED\u30C3\u30D7\u3059\u308B\u304B\u3001\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044","enable":"\u6709\u52B9","enable_database":"\u30B9\u30AD\u30E3\u30F3\u3057\u305F\u672C\u3092\u30ED\u30FC\u30AB\u30EB\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306B\u4FDD\u5B58\u3059\u308B","enable_database_description":"\u30ED\u30FC\u30AB\u30EB\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306B\u30B9\u30AD\u30E3\u30F3\u3057\u305F\u66F8\u7C4D\u30C7\u30FC\u30BF\u3092\u4FDD\u5B58\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3059\u3002","enable_database_label":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3092\u6709\u52B9\u306B\u3059\u308B","db_type":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u7A2E\u5225: sqlite \u307E\u305F\u306F postgres","db_dsn":"PostgreSQL \u63A5\u7D9A\u6587\u5B57\u5217","enable_file_upload":"\u30D5\u30A1\u30A4\u30EB\u306E\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3092\u6709\u52B9\u306B\u3059\u308B","enable_funnel":"Funnel\u6709\u52B9","enable_plugin":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30B7\u30B9\u30C6\u30E0\u3092\u6709\u52B9\u306B\u3059\u308B","enable_plugin_description":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30B7\u30B9\u30C6\u30E0\u3092\u6709\u52B9\u306B\u3057\u3001\u30DA\u30FC\u30B8\u306B\u30AB\u30B9\u30BF\u30E0\u306EHTML\u3001CSS\u3001JavaScript\u30B3\u30FC\u30C9\u3092\u633F\u5165\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3059\u3002","enable_tailscale":"Tailscale\u3092\u6709\u52B9\u5316","enable_tailscale_description":"Tailscale\u306E\u5185\u7DB2\u900F\u904E\u6A5F\u80FD\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002\u521D\u56DE\u306E\u6709\u52B9\u5316\u6642\u306B\u306F\u3001Tailscale\u7BA1\u7406\u30B3\u30F3\u30BD\u30FC\u30EB\u3067\u306E\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002","enable_upload":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6A5F\u80FD\u3092\u6709\u52B9\u306B\u3059\u308B","enable_upload_description":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6A5F\u80FD\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002","enabled_plugins":"\u6709\u52B9\u306A\u30D7\u30E9\u30B0\u30A4\u30F3","epub_cannot_resort":"epub\u30D5\u30A1\u30A4\u30EB\u306E\u4E26\u3079\u66FF\u3048\u304C\u3067\u304D\u307E\u305B\u3093\uFF1A","err_add_book_empty_bookid":"\u66F8\u7C4D\u8FFD\u52A0\u30A8\u30E9\u30FC\uFF1ABookID\u304C\u7A7A\u3067\u3059","err_add_bookstore_key_exists":"\u66F8\u5EAB\u8FFD\u52A0\u30A8\u30E9\u30FC\uFF1A\u30AD\u30FC\u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059 [%s]","err_add_bookstore_key_not_found":"\u66F8\u5EAB\u8FFD\u52A0\u30A8\u30E9\u30FC\uFF1A\u30AD\u30FC\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093 [%s]","err_add_config_failed":"\u8A2D\u5B9A\u306E\u8FFD\u52A0\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_cannot_find_book_parentfolder":"\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001parentFolder=%s","err_cannot_find_book_topofshelf":"\u30A8\u30E9\u30FC\uFF1ATopOfShelfInfo\u3067\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_cannot_find_child_books":"\u5B50\u66F8\u7C4D\u30C7\u30FC\u30BF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001BookID\uFF1A%s","err_cannot_find_group":"\u30B0\u30EB\u30FC\u30D7\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001id=%s","err_charset_not_found":"\u6587\u5B57\u30BB\u30C3\u30C8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_config_locked":"\u8A2D\u5B9A\u304C\u30ED\u30C3\u30AF\u3055\u308C\u3066\u3044\u308B\u305F\u3081\u3001\u5909\u66F4\u3067\u304D\u307E\u305B\u3093","err_container_xml_empty":"container.xml\u306E\u5185\u5BB9\u304C\u7A7A\u3067\u3059","err_content_type_not_found":"\u30AD\u30E3\u30C3\u30B7\u30E5\u5185\u3067contentType\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_countpages_pdf_invalid":"CountPagesOfPDF: \u7121\u52B9\u306APDF: %s %s","err_delete_config_failed":"\u8A2D\u5B9A\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_delete_store_failed":"\u66F8\u5EAB\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_deletebook_cannot_find":"DeleteBook\uFF1A\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001id=%s","err_error_closing_network_listener":"\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u30EA\u30B9\u30CA\u30FC\u306E\u30AF\u30ED\u30FC\u30BA\u30A8\u30E9\u30FC: %v","err_error_closing_tailscale_server":"Tailscale\u30B5\u30FC\u30D0\u30FC\u306E\u30AF\u30ED\u30FC\u30BA\u30A8\u30E9\u30FC: %v","err_error_stopping_tailscale_server":"Tailscale\u30B5\u30FC\u30D0\u30FC\u306E\u505C\u6B62\u30A8\u30E9\u30FC: %v","err_extract_path_not_found":"\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u5185\u3067extractPath\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_failed_to_add_config_value":"\u8A2D\u5B9A\u5024\u306E\u8FFD\u52A0\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_create_tailscale_funnel_listener":"Tailscale funnel\u30EA\u30B9\u30CA\u30FC\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F %s: %v","err_failed_to_create_tailscale_listener":"Tailscale\u30EA\u30B9\u30CA\u30FC\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F %s: %v","err_failed_to_create_tailscale_local_client":"Tailscale\u30ED\u30FC\u30AB\u30EB\u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_find_executable_path":"\u30A8\u30E9\u30FC: \u5B9F\u884C\u30D5\u30A1\u30A4\u30EB\u30D1\u30B9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_failed_to_find_home_directory":"\u30A8\u30E9\u30FC: \u30DB\u30FC\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_failed_to_get_config_dir":"\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_parse_bool":"\'%s\'\u3092bool\u3068\u3057\u3066\u89E3\u6790\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %v","err_failed_to_parse_int":"\'%s\'\u3092int\u3068\u3057\u3066\u89E3\u6790\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %v","err_failed_to_read_embedded_data":"\u57CB\u3081\u8FBC\u307F\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_read_embedded_image":"\u57CB\u3081\u8FBC\u307F\u753B\u50CF\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_run_tailscale":"Tailscale\u306E\u5B9F\u884C\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_failed_to_set_config_value":"\u8A2D\u5B9A\u5024\u306E\u8A2D\u5B9A\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_field_cannot_set":"\u30D5\u30A3\u30FC\u30EB\u30C9 \'%s\' \u3092\u8A2D\u5B9A\u3067\u304D\u307E\u305B\u3093","err_field_element_not_string":"\u30D5\u30A3\u30FC\u30EB\u30C9 \'%s\' \u306E\u8981\u7D20\u578B\u304Cstring\u3067\u306F\u3042\u308A\u307E\u305B\u3093","err_field_not_exists":"\u30D5\u30A3\u30FC\u30EB\u30C9 \'%s\' \u304C\u5B58\u5728\u3057\u307E\u305B\u3093","err_field_not_slice_type":"\u30D5\u30A3\u30FC\u30EB\u30C9 \'%s\' \u306F\u30B9\u30E9\u30A4\u30B9\u578B\u3067\u306F\u3042\u308A\u307E\u305B\u3093","err_field_type_not_supported":"\u30D5\u30A3\u30FC\u30EB\u30C9 \'%s\' \u306E\u578B\u306F\u8A2D\u5B9A\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093: %s","err_file_does_not_exist":"\u30D5\u30A1\u30A4\u30EB\u304C\u5B58\u5728\u3057\u307E\u305B\u3093:%s","err_file_not_found_in_archive":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u3067\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_file_not_rar_archive":"\u30D5\u30A1\u30A4\u30EB\u306FRAR\u30A2\u30FC\u30AB\u30A4\u30D6\u3067\u306F\u3042\u308A\u307E\u305B\u3093","err_file_not_zip_archive":"\u30D5\u30A1\u30A4\u30EB\u306FZIP\u30A2\u30FC\u30AB\u30A4\u30D6\u3067\u306F\u3042\u308A\u307E\u305B\u3093","err_funnel_mode_ports_only":"funnel\u30E2\u30FC\u30C9\u306F443\u30018443\u300110000\u30DD\u30FC\u30C8\u306E\u307F\u30B5\u30DD\u30FC\u30C8\u3057\u307E\u3059","err_book_id_required":"book_id \u306F\u5FC5\u9808\u3067\u3059","err_book_not_found":"\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001ID:%s","err_delete_bookmark_failed":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_getbook_cannot_find":"GetBook\uFF1A\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001id=%s","err_getbookmark_cannot_find":"GetBookMark\uFF1A\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001id=%s","err_getbookshelf_error":"GetBookShelf\u30A8\u30E9\u30FC: %v","err_getdata_from_epub_error":"getDataFromEpub\u30A8\u30E9\u30FC\u3002epubPath:%s  needFile:%s","err_getparentbook_cannot_find":"GetParentBook: childID\u3067\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093=%s","err_imageresize_maxheight_error":"ImageResizeByMaxHeight \u30A8\u30E9\u30FC maxHeight(%d) > sourceHeight(%d)","err_imageresize_maxwidth_error":"ImageResizeByMaxWidth \u30A8\u30E9\u30FC maxWidth(%d) > sourceWidth(%d)","err_imaging_decode_error":"imaging.Decode() \u30A8\u30E9\u30FC","err_imaging_encode_error":"imaging.Encode() \u30A8\u30E9\u30FC","err_internal_server":"\u30B5\u30FC\u30D0\u30FC\u5185\u90E8\u30A8\u30E9\u30FC","err_invalid_json_request":"\u7121\u52B9\u306A JSON \u30EA\u30AF\u30A8\u30B9\u30C8\u3067\u3059","err_mark_type_invalid":"\u7121\u52B9\u306A mark_type \u3067\u3059\u3002\'auto\' \u307E\u305F\u306F \'user\' \u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044","err_mark_type_required":"mark_type \u306F\u5FC5\u9808\u3067\u3059","err_invalid_number":"\u6709\u52B9\u306A\u6570\u5B57\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044","err_invalid_store_path":"\u7121\u52B9\u306A\u66F8\u5EAB\u30D1\u30B9: %s","err_jpeg_encode_error":"digestImage jpeg.Encode() \u30A8\u30E9\u30FC","err_login_required":"\u5148\u306B\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044","err_must_be_nonempty_config_pointer":"\u7A7A\u3067\u306A\u3044 *Config \u30DD\u30A4\u30F3\u30BF\u3067\u3042\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059","err_name_in_archive_empty":"nameInArchive\u304C\u7A7A\u3067\u3059","err_needfile_empty":"needFile\u304C\u7A7A\u3067\u3059","err_network_error":"\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u30A8\u30E9\u30FC\u3001\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044","err_no_valid_opf_path":"container.xml\u3067\u6709\u52B9\u306AOPF\u30D1\u30B9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_number_not_found":"\u6570\u5B57\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_password_mismatch":"\u5165\u529B\u3057\u305F\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002\u518D\u5EA6\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044","err_page_index_invalid_number":"\u7121\u52B9\u306A page_index \u3067\u3059\u3002\u6570\u5B57\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044","err_page_index_out_of_range":"page_index \u304C\u7BC4\u56F2\u5916\u3067\u3059","err_page_index_required":"page_index \u306F\u5FC5\u9808\u3067\u3059","err_rescan_store_failed":"\u66F8\u5EAB\u306E\u518D\u30B9\u30AD\u30E3\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_restart_web_server_failed":"Web \u30B5\u30FC\u30D0\u30FC\u306E\u518D\u8D77\u52D5\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","err_save_config_failed":"\u8A2D\u5B9A\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_scan_file_error":"\u30D5\u30A1\u30A4\u30EB\u30B9\u30AD\u30E3\u30F3\u30A8\u30E9\u30FC","err_server_shutdown_failed":"\u30B5\u30FC\u30D0\u30FC\u306E\u30B7\u30E3\u30C3\u30C8\u30C0\u30A6\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_server_start_failed":"\u30B5\u30FC\u30D0\u30FC\u306E\u8D77\u52D5\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_slice_not_supported":"\u3053\u306E\u30B9\u30E9\u30A4\u30B9\u8A2D\u5B9A\u306F\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u307E\u305B\u3093\uFF08[]string\u306E\u307F\u30B5\u30DD\u30FC\u30C8\uFF09","err_store_bookmark_failed":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_store_path_conflict":"\u66F8\u5EAB\u30D1\u30B9\u306E\u7AF6\u5408","err_store_path_is_parent_of_existing":"\u65B0\u3057\u3044\u66F8\u5EAB\u30D1\u30B9\u306F\u65E2\u5B58\u306E\u66F8\u5EAB\u306E\u89AA\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3067\u3059: %s \u306F %s \u306E\u89AA\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3067\u3059","err_store_path_is_subdir_of_existing":"\u65B0\u3057\u3044\u66F8\u5EAB\u30D1\u30B9\u306F\u65E2\u5B58\u306E\u66F8\u5EAB\u306E\u30B5\u30D6\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3067\u3059: %s \u306F %s \u306E\u30B5\u30D6\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3067\u3059","err_store_url_already_exists_error":"\u66F8\u5EABURL\u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059: %s","err_storebookmark_cannot_find":"StoreBookMark\uFF1A\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001id=%s","err_storebookmark_unknown_type":"StoreBookMark\uFF1A\u4E0D\u660E\u306A\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u30BF\u30A4\u30D7","err_tailscale_http_server_error":"Tailscale HTTP\u30B5\u30FC\u30D0\u30FC\u30A8\u30E9\u30FC: %v","err_tailscale_netlistener_nil":"Tailscale netListener\u304Cnil\u3067\u3059\uFF1B\u30B5\u30FC\u30D0\u30FC\u306F\u8D77\u52D5\u3057\u307E\u305B\u3093","err_unsupported_archive_format":"\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u306A\u3044\u30A2\u30FC\u30AB\u30A4\u30D6\u5F62\u5F0F\u3001\u307E\u305F\u306F\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u3067\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","err_update_config_failed":"\u8A2D\u5B9A\u306E\u66F4\u65B0\u306B\u5931\u6557\u3057\u307E\u3057\u305F","err_update_login_settings_failed":"\u30ED\u30B0\u30A4\u30F3\u8A2D\u5B9A\u306E\u66F4\u65B0\u306B\u5931\u6557\u3057\u307E\u3057\u305F","exceeds_maximum_depth":"\u6700\u5927\u691C\u7D22\u6DF1\u5EA6\u3092\u8D85\u3048\u3066\u3044\u307E\u3059\u3002MaxDepth =","exclude_path":"\u30D1\u30B9\u3092\u9664\u5916\u3059\u308B","exclude_path_description":"\u672C\u3092\u30B9\u30AD\u30E3\u30F3\u3059\u308B\u3068\u304D\u306B\u3001\u9664\u5916\u3059\u308B\u5FC5\u8981\u304C\u3042\u308B\u30D5\u30A1\u30A4\u30EB\u307E\u305F\u306F\u30D5\u30A9\u30EB\u30C0\u30FC\u306E\u540D\u524D","file_uploaded_successfully":"\u30D5\u30A1\u30A4\u30EB\u306E\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u306B\u6210\u529F\u3057\u307E\u3057\u305F\u3002","first_media":"\u6700\u521D\u306E\u30A2\u30A4\u30C6\u30E0\u3067\u3059","found_config_file":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F\uFF1A","frp_setting_save_completed":"frpc\u8A2D\u5B9A\u306E\u4FDD\u5B58\u306B\u6210\u529F\u3057\u307E\u3057\u305F\u3002","frpc_ini_error":"frpc ini\u521D\u671F\u5316\u30A8\u30E9\u30FC","funnel_login_check":"\u30D5\u30A1\u30CD\u30EB\u30ED\u30B0\u30A4\u30F3\u306E\u78BA\u8A8D","funnel_login_check_description":"Funnel \u30C8\u30F3\u30CD\u30EB\u3092\u6709\u52B9\u306B\u3059\u308B\u524D\u306B\u3001Comigo \u306E\u30ED\u30B0\u30A4\u30F3\u4FDD\u8B77\u304C\u5229\u7528\u53EF\u80FD\u3067\u3042\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u307E\u3059\u3002","funnel_login_check_enabled_but_no_password":"\u300CFunnel \u30ED\u30B0\u30A4\u30F3\u78BA\u8A8D\u300D\u306F\u6709\u52B9\u3067\u3059\u304C\u3001Comigo \u306E\u30ED\u30B0\u30A4\u30F3\u4FDD\u8B77\u304C\u307E\u3060\u5229\u7528\u3067\u304D\u306A\u3044\u305F\u3081\u3001Funnel \u30C8\u30F3\u30CD\u30EB\u3092\u6709\u52B9\u306B\u3067\u304D\u307E\u305B\u3093\u3002","funnel_not_set_hint":"Funnel\u6A29\u9650\u3092\u4F7F\u7528\u3059\u308B\u306B\u306F\u3001\u6B21\u306E\u8A2D\u5B9A\u304C\u5FC5\u8981\u3067\u3059\uFF1A","funnel_require_acl_1":"Tailscale\u30B3\u30F3\u30BD\u30FC\u30EB\u306EACL\u30D1\u30CD\u30EB\u3067","funnel_require_acl_2":"ACL\u30EB\u30FC\u30EB\u3092\u7DE8\u96C6\u3057\u3001Funnel\u96A7\u9053\u3092\u6709\u52B9\u5316\u3057\u307E\u3059\u3002","funnel_require_acl_3":"\uFF08\u30B5\u30F3\u30D7\u30EBJSON\u30D5\u30A1\u30A4\u30EB\u3092\u3053\u3061\u3089\u304B\u3089\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\uFF09\u3002","funnel_require_dns_1":"Tailscale\u30B3\u30F3\u30BD\u30FC\u30EB\u306EDNS\u30D1\u30CD\u30EB\u3067","funnel_require_dns_2":"MagicDNS\u3068HTTPS\u6A5F\u80FD\u3092\u6709\u52B9\u5316\u3057\u307E\u3059\u3002","funnel_require_password_1":"\u300C\u30D5\u30A1\u30CD\u30EB\u30ED\u30B0\u30A4\u30F3\u306E\u78BA\u8A8D\u300D\u3092\u6709\u52B9\u306B\u3059\u308B\u5834\u5408\u3001\u30D7\u30E9\u30A4\u30D9\u30FC\u30C8\u30A2\u30AF\u30BB\u30B9\u3092\u78BA\u4FDD\u3059\u308B\u305F\u3081\u306B\u8A8D\u8A3C\uFF08\u30ED\u30B0\u30A4\u30F3\u30D1\u30B9\u30EF\u30FC\u30C9\uFF09\u3092\u6709\u52B9\u306B\u3059\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002","funnel_setup_done":"Funnel\u306E\u8A2D\u5B9A\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F","funnel_setup_not_done":"Funnel\u306E\u8A2D\u5B9A\u304C\u5FC5\u8981\u3067\u3059","funnel_status":"Funnel\u72B6\u614B","funnel_tunnel_description":"Funnel\u30E2\u30FC\u30C9\uFF08\u30D1\u30D6\u30EA\u30C3\u30AF\u30A2\u30AF\u30BB\u30B9\uFF09\u3002\u516C\u958B\u3057\u305F\u304F\u306A\u3044\u5834\u5408\u306F\u3001\u30D1\u30B9\u30EF\u30FC\u30C9\u4FDD\u8B77\u3092\u8A2D\u5B9A\u3059\u308B\u3053\u3068\u3092\u63A8\u5968\u3057\u307E\u3059\u3002Funnel\u30E2\u30FC\u30C9\u3067\u306F443\u30018443\u300110000\u30DD\u30FC\u30C8\u306E\u307F\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002","funnel_tunnel_label":"Funnel\u30E2\u30FC\u30C9\uFF08\u30D1\u30D6\u30EA\u30C3\u30AF\u30A2\u30AF\u30BB\u30B9\uFF09","get_ip_error":"IP\u53D6\u5F97\u30A8\u30E9\u30FC\uFF1A","grid_line":"\u30B0\u30EA\u30C3\u30C9\u7DDA","grid_point":"\u30B0\u30EA\u30C3\u30C9\u70B9","hint":"Hint","hint_first_page":"\u6700\u521D\u306E\u30DA\u30FC\u30B8\u3067\u306F\u9032\u3081\u307E\u305B\u3093","hint_last_page":"\u3053\u308C\u304C\u6700\u5F8C\u306E\u30DA\u30FC\u30B8\u3067\u3059","hint_page_num_out_of_range":"\u30DA\u30FC\u30B8\u756A\u53F7\u304C\u7BC4\u56F2\u5916\u3067\u3059","home_directory":"\u30DB\u30FC\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA","host":"\u30C9\u30E1\u30A4\u30F3\u540D","host_description":"QR\u30B3\u30FC\u30C9\u3067\u8868\u793A\u3055\u308C\u308B\u30DB\u30B9\u30C8\u540D\u3092\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA\u3057\u307E\u3059\u3002\\n\u30C7\u30D5\u30A9\u30EB\u30C8\u306F\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF \u30AB\u30FC\u30C9\u306E IP \u3067\u3059\u3002","host_system":"\u30DB\u30B9\u30C8\u30B7\u30B9\u30C6\u30E0","how_many_books_update":"\u30D1\u30B9 %v \u66F4\u65B0 %v \u518A\u306E\u66F8\u7C4D","scroll_reading":"\u30B9\u30AF\u30ED\u30FC\u30EB\u8AAD\u66F8","flip_reading":"\u30DA\u30FC\u30B8\u3081\u304F\u308A\u8AAD\u66F8","switch_scroll_reading":"\u30B9\u30AF\u30ED\u30FC\u30EB\u8AAD\u66F8\u306B\u5207\u66FF","switch_flip_reading":"\u30DA\u30FC\u30B8\u3081\u304F\u308A\u8AAD\u66F8\u306B\u5207\u66FF","scroll_load_mode":"\u30B9\u30AF\u30ED\u30FC\u30EB\u8AAD\u307F\u8FBC\u307F:","scroll_load_mode_infinite":"\u7121\u9650\u30B9\u30AF\u30ED\u30FC\u30EB","scroll_load_mode_lazy":"\u9045\u5EF6\u8AAD\u307F\u8FBC\u307F","scroll_load_mode_paged":"\u30DA\u30FC\u30B8\u5206\u5272\u8AAD\u307F\u8FBC\u307F","scroll_page_limit":"\u30DA\u30FC\u30B8\u4E0A\u9650:","init_database":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3092\u521D\u671F\u5316\uFF1A","ip_address":"IP\u30A2\u30C9\u30EC\u30B9","lang":"\u30A4\u30F3\u30BF\u30FC\u30D5\u30A7\u30FC\u30B9\u8A00\u8A9E\u8A2D\u5B9A\uFF08auto\u3001zh\u3001en\u3001ja\uFF09\u3001\u30C7\u30D5\u30A9\u30EB\u30C8\u306Fauto\uFF08\u81EA\u52D5\u691C\u51FA\uFF09","last_media":"\u6700\u5F8C\u306E\u30A2\u30A4\u30C6\u30E0\u3067\u3059","limit_width":"\u5E45\u5236\u9650:","loading":"\u8AAD\u307F\u8FBC\u307F\u4E2D...","local_host":"\u30C9\u30E1\u30A4\u30F3\u540D\u306E\u8A2D\u5B9A","local_reading":"\u30ED\u30FC\u30AB\u30EB\u30EA\u30FC\u30C7\u30A3\u30F3\u30B0\uFF1A","log_add_array_config_handler":"\u914D\u5217\u8A2D\u5B9A\u30CF\u30F3\u30C9\u30E9\u30FC\u3092\u8FFD\u52A0: %s","log_add_book_error":"AddBook_error \u66F8\u7C4DID: %s %s","log_add_remote_store":"\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u3092\u8FFD\u52A0: %s (\u30D7\u30ED\u30C8\u30B3\u30EB: %s, \u30DB\u30B9\u30C8: %s)","log_api_health_check_failed":"API\u30D8\u30EB\u30B9\u30C1\u30A7\u30C3\u30AF\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u3051\u307E\u305B\u3093: %v","log_api_healthy_ready":"Comigo API\u304C\u6B63\u5E38\u306B\u52D5\u4F5C\u3057\u3001\u6E96\u5099\u304C\u6574\u3044\u307E\u3057\u305F","log_args_index":"args[%d]: %s","log_auto_rescan_no_new_books_skip_reload_prompt":"\u5B9A\u671F\u30B9\u30AD\u30E3\u30F3\u3067\u65B0\u898F\u66F8\u7C4D\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u306E\u6848\u5185\u306F\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3057\u305F\u3002","log_auto_tls_enabled_for_domain":"\u81EA\u52D5TLS\u304C\u6709\u52B9\u306B\u306A\u308A\u307E\u3057\u305F\u3001\u30C9\u30E1\u30A4\u30F3: %s","log_book_data_already_exists":"\u66F8\u7C4D\u30C7\u30FC\u30BF\u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059: %s  %s","log_book_data_directory_not_exist":"\u66F8\u7C4D\u30C7\u30FC\u30BF\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u304C\u307E\u3060\u5B58\u5728\u3057\u307E\u305B\u3093: %s","log_book_file_not_exist_skip":"\u66F8\u7C4D\u30D5\u30A1\u30A4\u30EB\u304C\u5B58\u5728\u3057\u306A\u3044\u305F\u3081\u3001\u8AAD\u307F\u8FBC\u307F\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3057\u305F: %s","log_book_version_minor_mismatch":"\u66F8\u7C4D %s \u306E\u30DE\u30A4\u30CA\u30FC\u30D0\u30FC\u30B8\u30E7\u30F3\u304C\u7570\u306A\u308A\u307E\u3059\uFF08\u30AD\u30E3\u30C3\u30B7\u30E5: %s\u3001\u73FE\u5728: %s\uFF09\u3001\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u79FB\u884C\u3057\u3066\u518D\u30B9\u30AD\u30E3\u30F3\u3057\u307E\u3059","log_book_version_mismatch_skip":"\u66F8\u7C4D %s \u306E\u30C7\u30FC\u30BF\u30D0\u30FC\u30B8\u30E7\u30F3\u306F\u672A\u5BFE\u5FDC\u3067\u3059\uFF08\u30AD\u30E3\u30C3\u30B7\u30E5: %s\u3001\u6700\u5C0F\u5BFE\u5FDC: %s\uFF09\u3001\u8AAD\u66F8\u5C65\u6B74\u3092\u4FDD\u6301\u3057\u3066\u518D\u30B9\u30AD\u30E3\u30F3\u3057\u307E\u3059","log_bookmark_migrated":"\u66F8\u7C4D %s \u306E %d \u500B\u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u6B63\u5E38\u306B\u79FB\u884C\u3057\u307E\u3057\u305F","log_bookmark_saved_for_migration":"\u66F8\u7C4D %s \u306E %d \u500B\u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3001\u79FB\u884C\u5F85\u3061","log_books_saved_to_database_successfully":"SaveBooksToDatabase: %d \u518A\u306E\u66F8\u7C4D\u3092\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306B\u6B63\u5E38\u306B\u4FDD\u5B58\u3057\u307E\u3057\u305F","log_cache_hit_memory":"\u30E1\u30E2\u30EA\u30AD\u30E3\u30C3\u30B7\u30E5\u306B\u30D2\u30C3\u30C8: %s","log_cannot_shorten_id":"ID\u3092\u77ED\u7E2E\u3067\u304D\u307E\u305B\u3093: %s","log_cfg_host_enabled_plugin_list":"cfg.Host: %v , cfg.EnabledPluginList: %v","log_cfg_save_to":"\u8A2D\u5B9A\u3092 %s \u306B\u4FDD\u5B58","log_checking_book_files_exist":"\u66F8\u7C4D\u30D5\u30A1\u30A4\u30EB\u306E\u5B58\u5728\u3092\u78BA\u8A8D\u4E2D...","log_checking_cfg_sharename":"\u8A2D\u5B9AShareName\u3092\u78BA\u8A8D\u4E2D","log_checking_store_exist":"\u66F8\u5EAB\u306E\u5B58\u5728\u3092\u78BA\u8A8D\u4E2D...","log_child_book_id_missing_in_cover_url":"\u30AB\u30D0\u30FC URL \u306B\u5B50\u66F8\u7C4D ID \u304C\u3042\u308A\u307E\u305B\u3093","log_cleared_temp_files":"\u4E00\u6642\u30D5\u30A1\u30A4\u30EB\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3057\u305F: %s","log_config_changed_restart_tailscale":"\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3001Tailscale \u3092\u518D\u8D77\u52D5\u3057\u3066\u3044\u307E\u3059...","log_config_changed_restart_web":"\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3001Web \u30B5\u30FC\u30D0\u30FC\u3092\u518D\u8D77\u52D5\u3057\u3066\u3044\u307E\u3059...","log_config_changed_start_tailscale":"\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3001Tailscale \u3092\u8D77\u52D5\u3057\u3066\u3044\u307E\u3059...","log_config_changed_stop_tailscale":"\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3001Tailscale \u3092\u505C\u6B62\u3057\u3066\u3044\u307E\u3059...","log_configured_store_urls":"\u8A2D\u5B9A\u3055\u308C\u305F\u66F8\u5EABURL: %v","log_content_type_not_found_in_cache":"\u30AD\u30E3\u30C3\u30B7\u30E5\u5185\u3067ContentType\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001\u30AD\u30FC: %+v","log_copied_url_to_clipboard":"URL\u3092\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F: %s","log_countpages_pdf_invalid_error":"CountPagesOfPDF: \u7121\u52B9\u306APDF: %v \u30A8\u30E9\u30FC: %v","log_created_new_book":"\u65B0\u3057\u3044\u66F8\u7C4D\u3092\u4F5C\u6210\u3057\u307E\u3057\u305F: %s","log_custom_tls_cert":"\u30AB\u30B9\u30BF\u30E0TLS\u8A3C\u660E\u66F8 CertFile: %s KeyFile: %s","log_database_initialized_successfully":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u304C\u6B63\u5E38\u306B\u521D\u671F\u5316\u3055\u308C\u307E\u3057\u305F","log_sqlite_schema_rebuilt":"SQLite \u306E\u69CB\u9020\u306B\u4E92\u63DB\u6027\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u65E7\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3092 %s \u306B\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3057\u3001\u65B0\u898F\u4F5C\u6210\u3057\u307E\u3059","log_delete_array_config_handler":"\u914D\u5217\u8A2D\u5B9A\u30CF\u30F3\u30C9\u30E9\u30FC\u3092\u524A\u9664: %s","log_delete_book_cache_error":"DeleteBookCache \u30A8\u30E9\u30FC: %s","log_delete_book_json_error":"DeleteBookJson \u30A8\u30E9\u30FC: %s","log_delete_cover_cache_error":"DeleteCoverCache \u30A8\u30E9\u30FC: %s","log_delete_store":"\u66F8\u5EAB\u3092\u524A\u9664\u4E2D: %s","log_deleted_books_count":"%d \u518A\u306E\u66F8\u7C4D\u3092\u524A\u9664\u3057\u307E\u3057\u305F","log_disable_mutex_plugin_auto_flip":"\u76F8\u4E92\u6392\u4ED6\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u7121\u52B9\u306B: auto_flip","log_disable_mutex_plugin_sketch_practice":"\u76F8\u4E92\u6392\u4ED6\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u7121\u52B9\u306B: sketch_practice","log_download_file":"\u30D5\u30A1\u30A4\u30EB\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u4E2D: %s","log_epub_metadata_remote_not_supported":"EPUB\u30E1\u30BF\u30C7\u30FC\u30BF\u62BD\u51FA\u306F\u30EA\u30E2\u30FC\u30C8\u30B9\u30C8\u30EA\u30FC\u30DF\u30F3\u30B0\u3067\u306F\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u307E\u305B\u3093","log_error_accessing_book_data_directory":"\u66F8\u7C4D\u30C7\u30FC\u30BF\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u30A8\u30E9\u30FC: %s","log_error_adding_book":"\u66F8\u7C4D %s \u306E\u8FFD\u52A0\u30A8\u30E9\u30FC: %s","log_error_adding_book_to_store":"\u66F8\u7C4D %s \u3092\u66F8\u5EAB\u306B\u8FFD\u52A0\u3059\u308B\u30A8\u30E9\u30FC: %s","log_error_adding_subfolder":"\u30B5\u30D6\u30D5\u30A9\u30EB\u30C0\u30FC\u306E\u8FFD\u52A0\u30A8\u30E9\u30FC: %s","log_error_clearing_temp_files":"\u4E00\u6642\u30D5\u30A1\u30A4\u30EB\u306E\u30AF\u30EA\u30A2\u30A8\u30E9\u30FC: %s","log_error_closing_zip_writer":"zip \u30E9\u30A4\u30BF\u30FC\u306E\u30AF\u30ED\u30FC\u30BA\u30A8\u30E9\u30FC: %s","log_error_creating_new_book_group":"\u65B0\u3057\u3044\u66F8\u7C4D\u30B0\u30EB\u30FC\u30D7\u306E\u4F5C\u6210\u30A8\u30E9\u30FC: %s","log_error_creating_zip_entry":"zip \u30A8\u30F3\u30C8\u30EA\u4F5C\u6210\u30A8\u30E9\u30FC: %s, \u30A8\u30E9\u30FC: %s","log_error_deleting_book":"\u66F8\u7C4D %s \u306E\u524A\u9664\u30A8\u30E9\u30FC: %s","log_error_deleting_book_json_file":"\u66F8\u7C4D %s \u306EJSON\u30D5\u30A1\u30A4\u30EB\u524A\u9664\u30A8\u30E9\u30FC: %s","log_error_deleting_corrupted_file":"\u7834\u640D\u3057\u305F\u30D5\u30A1\u30A4\u30EB %s \u306E\u524A\u9664\u30A8\u30E9\u30FC: %s","log_error_deleting_orphan_metadata":"\u5B64\u7ACB\u3057\u305F\u30E1\u30BF\u30C7\u30FC\u30BF\u30D5\u30A1\u30A4\u30EB %s \u306E\u524A\u9664\u30A8\u30E9\u30FC: %s","log_error_deleting_version_mismatch_metadata":"\u30D0\u30FC\u30B8\u30E7\u30F3\u4E0D\u4E00\u81F4\u306E\u30E1\u30BF\u30C7\u30FC\u30BF\u30D5\u30A1\u30A4\u30EB %s \u306E\u524A\u9664\u30A8\u30E9\u30FC: %s","log_error_failed_save_to_directory":"\u30A8\u30E9\u30FC: %s \u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3078\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F","log_error_failed_to_delete_config":"\u30A8\u30E9\u30FC: %s \u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u5185\u306E\u8A2D\u5B9A\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F","log_error_find_config_in":"\u30A8\u30E9\u30FC: %s %s \u3067\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F","log_error_getting_absolute_path":"\u7D76\u5BFE\u30D1\u30B9\u306E\u53D6\u5F97\u30A8\u30E9\u30FC: %v","log_error_getting_book_group":"\u66F8\u7C4D\u30B0\u30EB\u30FC\u30D7\u306E\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_error_initializing_main_folder":"\u30E1\u30A4\u30F3\u30D5\u30A9\u30EB\u30C0\u30FC\u306E\u521D\u671F\u5316\u30A8\u30E9\u30FC: %s","log_error_listing_books":"\u66F8\u7C4D\u306E\u4E00\u89A7\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_error_listing_books_from_database":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u304B\u3089\u66F8\u7C4D\u306E\u4E00\u89A7\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_found_parent_book_group":"\u89AA\u66F8\u7C4D\u30B0\u30EB\u30FC\u30D7\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F: child=%s group=%s","log_error_num_value":"\u30A8\u30E9\u30FC\u6570\u5024: %s","log_error_opening_file":"\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u304F\u30A8\u30E9\u30FC: %s, \u30A8\u30E9\u30FC: %s","log_error_reading_book_data_directory":"\u66F8\u7C4D\u30C7\u30FC\u30BF\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u8AAD\u307F\u8FBC\u307F\u30A8\u30E9\u30FC: %s","log_error_reading_file":"\u30D5\u30A1\u30A4\u30EB %s \u306E\u8AAD\u307F\u8FBC\u307F\u30A8\u30E9\u30FC: %s","log_error_saving_book":"\u66F8\u7C4D %s \u306E\u4FDD\u5B58\u30A8\u30E9\u30FC: %s","log_error_saving_book_to_json":"\u66F8\u7C4D %s \u3092JSON\u306B\u4FDD\u5B58\u3059\u308B\u30A8\u30E9\u30FC: %s","log_error_writing_file_to_zip":"zip \u3078\u306E\u66F8\u304D\u8FBC\u307F\u30A8\u30E9\u30FC: %s, \u30A8\u30E9\u30FC: %s","log_executable_name":"\u5B9F\u884C\u30D5\u30A1\u30A4\u30EB\u540D: %s","log_failed_savebookstodatabase":"SaveBooksToDatabase\u5931\u6557: %v","log_failed_to_access_path_in_archive":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u306E\u30D1\u30B9 %s \u3078\u306E\u30A2\u30AF\u30BB\u30B9\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_add_store_url_from_args":"\u5F15\u6570\u304B\u3089\u66F8\u5EABURL\u3092\u8FFD\u52A0\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %s","log_failed_to_add_working_directory_to_store_urls":"\u4F5C\u696D\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u66F8\u5EABURL\u306B\u8FFD\u52A0\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %s","log_failed_to_clear_folder_context_menu":"Windows\u30D5\u30A9\u30EB\u30C0\u30FC\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_copy_file_content":"\u30D5\u30A1\u30A4\u30EB\u5185\u5BB9\u306E\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_copy_url":"URL\u3092\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %v","log_failed_to_create_config_dir":"\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_create_desktop_shortcut":"\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_epub_generator":"EPUB \u30B8\u30A7\u30CD\u30EC\u30FC\u30BF\u306E\u4F5C\u6210\u306B\u5931\u6557: %s","log_failed_to_create_extract_path":"\u89E3\u51CD\u30D1\u30B9\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_file":"\u30D5\u30A1\u30A4\u30EB\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_filesystem":"\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_parent_directory":"\u89AA\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_tables":"\u30C6\u30FC\u30D6\u30EB\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_create_temp_config_dir":"\u4E00\u6642\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_decode_image_config_epub":"\u753B\u50CF\u8A2D\u5B9A\u306E\u30C7\u30B3\u30FC\u30C9\u306B\u5931\u6557: %v\u3001\u30C7\u30D5\u30A9\u30EB\u30C8\u5C3A\u5BF8\u3092\u4F7F\u7528\u3057\u307E\u3059","log_failed_to_delete_bookmark":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u524A\u9664\u306B\u5931\u6557: %v","log_failed_to_extract_file":"\u30D5\u30A1\u30A4\u30EB\u306E\u62BD\u51FA\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_extract_rar_file":"RAR\u30D5\u30A1\u30A4\u30EB\u306E\u89E3\u51CD\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_extract_zip_file":"ZIP\u30D5\u30A1\u30A4\u30EB\u306E\u89E3\u51CD\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_generate_epub":"EPUB \u306E\u751F\u6210\u306B\u5931\u6557: %s","log_failed_to_get_absolute_path_scan":"\u7D76\u5BFE\u30D1\u30B9\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_get_child_book":"\u5B50\u66F8\u7C4D\u306E\u53D6\u5F97\u306B\u5931\u6557: %s","log_failed_to_get_config_dir":"\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_get_container_xml":"container.xml\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_get_file_info":"\u30D5\u30A1\u30A4\u30EB\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_get_file_info_in_archive":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u306E\u30D5\u30A1\u30A4\u30EB\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_get_file_info_scan":"\u30D5\u30A1\u30A4\u30EB\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_get_free_port":"\u7A7A\u304D\u30DD\u30FC\u30C8\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_get_homedirectory":"\u30DB\u30FC\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_get_image_epub":"\u753B\u50CF\u306E\u53D6\u5F97\u306B\u5931\u6557 %s: %v","log_failed_to_get_image_list_from_epub":"EPUB\u304B\u3089\u753B\u50CF\u30EA\u30B9\u30C8\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_get_metadata_from_epub":"EPUB\u304B\u3089\u30E1\u30BF\u30C7\u30FC\u30BF\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_get_opf_file_path":"OPF\u30D5\u30A1\u30A4\u30EB\u30D1\u30B9\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_get_program_directory":"\u30D7\u30ED\u30B0\u30E9\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_get_relative_path":"\u76F8\u5BFE\u30D1\u30B9\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_get_working_directory":"\u4F5C\u696D\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_identify_archive_format":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5F62\u5F0F\u306E\u8B58\u5225\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_identify_file_format":"\u30D5\u30A1\u30A4\u30EB\u5F62\u5F0F\u306E\u8B58\u5225\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_open_database":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: %v","log_failed_to_open_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: %v","log_failed_to_open_file":"\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_open_file_get_single":"\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F %s: %v","log_failed_to_open_file_in_archive":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u30D5\u30A1\u30A4\u30EB\u306E\u30AA\u30FC\u30D7\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_open_file_unarchive":"\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: %v","log_failed_to_parse_container_xml":"container.xml\u306E\u89E3\u6790\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_parse_cover_url":"\u30AB\u30D0\u30FC URL \u306E\u89E3\u6790\u306B\u5931\u6557: %s","log_failed_to_parse_json":"JSON\u30C7\u30FC\u30BF\u306E\u89E3\u6790\u306B\u5931\u6557\u3057\u307E\u3057\u305F","log_failed_to_parse_opf_file":"OPF\u30D5\u30A1\u30A4\u30EB\u306E\u89E3\u6790\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_ping_database":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306EPing\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_read_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_failed_to_read_embedded_image":"\u57CB\u3081\u8FBC\u307F\u753B\u50CF\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557: %s","log_failed_to_read_file_content":"\u30D5\u30A1\u30A4\u30EB\u5185\u5BB9\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_read_file_from_cache":"\u30AD\u30E3\u30C3\u30B7\u30E5\u304B\u3089\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u307F\u5931\u6557: %v","log_failed_to_read_icon_file":"\u30A2\u30A4\u30B3\u30F3\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v\u3001\u30C7\u30D5\u30A9\u30EB\u30C8\u30A2\u30A4\u30B3\u30F3\u3092\u4F7F\u7528\u3057\u307E\u3059","log_failed_to_read_image_epub":"\u753B\u50CF\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557 %s: %v","log_failed_to_read_opf_file":"OPF\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_register_archive_handler":"\u30A2\u30FC\u30AB\u30A4\u30D6\u30CF\u30F3\u30C9\u30E9\u30FC\u306E\u767B\u9332\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_register_folder_context_menu":"Windows\u30D5\u30A9\u30EB\u30C0\u30FC\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u767B\u9332\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_register_windows_context_menu":"Windows\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u767B\u9332\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_save_results_to_database":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3078\u306E\u7D50\u679C\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_scan_store_path":"\u66F8\u5EAB\u30D1\u30B9\u306E\u30B9\u30AD\u30E3\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_set_field":"\u30D5\u30A3\u30FC\u30EB\u30C9 %s \u306E\u8A2D\u5B9A\u306B\u5931\u6557: %v","log_failed_to_set_language":"\u8A00\u8A9E\u306E\u8A2D\u5B9A\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_store_bookmark":"\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_toggle_tailscale":"Tailscale\u306E\u72B6\u614B\u3092\u5207\u308A\u66FF\u3048\u3089\u308C\u307E\u305B\u3093\u3067\u3057\u305F: %v","log_failed_to_unmarshal_json":"JSON\u306E\u9006\u30B7\u30EA\u30A2\u30EB\u5316\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_unregister_archive_handler":"\u30A2\u30FC\u30AB\u30A4\u30D6\u30CF\u30F3\u30C9\u30E9\u30FC\u306E\u767B\u9332\u89E3\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_unregister_windows_context_menu":"Windows\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u767B\u9332\u89E3\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_update_local_config":"\u30ED\u30FC\u30AB\u30EB\u8A2D\u5B9A\u306E\u66F4\u65B0\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_write_file_to_cache":"\u30D5\u30A1\u30A4\u30EB\u3092\u30AD\u30E3\u30C3\u30B7\u30E5\u306B\u66F8\u304D\u8FBC\u307F\u5931\u6557: %v","log_file_close_error":"file.Close() \u30A8\u30E9\u30FC: %s","log_file_not_found_skipping":"\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3001\u30B9\u30AD\u30C3\u30D7: %s","log_file_upload_success":"\u30D5\u30A1\u30A4\u30EB\u306E\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u306B\u6210\u529F\u3057\u307E\u3057\u305F: %s","log_flip_mode_book_id":"\u30DA\u30FC\u30B8\u3081\u304F\u308A\u8AAD\u66F8\u66F8\u7C4DID: %s","log_ftp_connecting":"FTP \u30B5\u30FC\u30D0\u30FC\u306B\u63A5\u7D9A\u4E2D %s (TLS: %v, \u30BF\u30A4\u30E0\u30A2\u30A6\u30C8: %v)","log_ftp_filesystem_connected":"FTP\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F: %s, \u30D9\u30FC\u30B9\u30D1\u30B9: %s","log_get_book_error":"\u66F8\u7C4D\u306E\u53D6\u5F97: %v","log_get_bookmarks_for_book_error":"\u66F8\u7C4D %s \u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_get_bookshelf_error":"\u672C\u68DA\u306E\u53D6\u5F97\u30A8\u30E9\u30FC: %v","log_get_child_books_count":"\u66F8\u7C4DID %v \u306E %v \u518A\u306E\u5B50\u66F8\u7C4D\u3092\u53D6\u5F97","log_get_child_books_for_bookid":"\u66F8\u7C4DID %s \u306E\u5B50\u66F8\u7C4D\u3092\u53D6\u5F97","log_get_config_dir_error":"GetConfigDir \u30A8\u30E9\u30FC: %s","log_get_file_error":"\u30D5\u30A1\u30A4\u30EB\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_get_file_info_failed":"\u30D5\u30A1\u30A4\u30EB\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_get_generated_image_params":"GetGeneratedImage: height=%s, width=%s, text=%s, font_size=%s","log_get_media_files_for_book_error":"\u66F8\u7C4D %s \u306E\u30E1\u30C7\u30A3\u30A2\u30D5\u30A1\u30A4\u30EB\u53D6\u5F97\u30A8\u30E9\u30FC: %s","log_getbook_error_common":"GetBook\u30A8\u30E9\u30FC: %s","log_getbook_error_scroll":"GetBook: %v","log_getimagefrompdf_imgdata_nil":"GetImageFromPDF: imgData\u304Cnil\u3067\u3059","log_getimagefrompdf_time":"GetImageFromPDF: %v","log_getpicturedata_error":"GetPictureData\u30A8\u30E9\u30FC: %s","log_html_tokenizer_error":"HTML\u30C8\u30FC\u30AF\u30CA\u30A4\u30B6\u30FC\u30A8\u30E9\u30FC: %v","log_invalid_port_number":"\u7121\u52B9\u306A\u30DD\u30FC\u30C8\u756A\u53F7\u3067\u3059\u3002\u30C7\u30D5\u30A9\u30EB\u30C8\u30DD\u30FC\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059: %d","log_language_changed_to_chinese":"\u8A00\u8A9E\u304C\u4E2D\u56FD\u8A9E\u306B\u5909\u66F4\u3055\u308C\u307E\u3057\u305F","log_language_changed_to_english":"\u8A00\u8A9E\u304C\u82F1\u8A9E\u306B\u5909\u66F4\u3055\u308C\u307E\u3057\u305F","log_language_changed_to_japanese":"\u8A00\u8A9E\u304C\u65E5\u672C\u8A9E\u306B\u5909\u66F4\u3055\u308C\u307E\u3057\u305F","log_load_custom_plugin_failed":"\u30AB\u30B9\u30BF\u30E0\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557: %v","log_loadbooks_error":"LoadBooks\u30A8\u30E9\u30FC %s","log_loaded_books_so_far":"\u3053\u308C\u307E\u3067\u306B %d \u518A\u306E\u66F8\u7C4D\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F\uFF08%s\uFF09","log_loading_books_from":"\u66F8\u7C4D\u3092 %s \u304B\u3089\u8AAD\u307F\u8FBC\u307F\u4E2D","log_local_book_existence_check_failed":"\u30ED\u30FC\u30AB\u30EB\u66F8\u7C4D\u306E\u5B58\u5728\u78BA\u8A8D\u306B\u5931\u6557: %s, \u30A8\u30E9\u30FC: %v","log_login_failed":"\u30ED\u30B0\u30A4\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30E6\u30FC\u30B6\u30FC\u540D: %s","log_no_changes_skipped_rescan":"\u8A2D\u5B9A\u306B\u5909\u66F4\u304C\u306A\u3044\u305F\u3081\u3001\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u518D\u30B9\u30AD\u30E3\u30F3\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3057\u305F","log_non_utf8_zip_error":"NonUTF-8 ZIP: %s, \u30A8\u30E9\u30FC: %s","log_open_database_error":"OpenDatabase\u30A8\u30E9\u30FC: %s","log_opening_browser":"\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u3044\u3066\u3044\u307E\u3059: %s","log_opening_comigo_project_page":"Comigo\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u30DA\u30FC\u30B8\u3092\u958B\u3044\u3066\u3044\u307E\u3059: https://github.com/yumenaka/comigo","log_path_error":"\u30D1\u30B9\u30A8\u30E9\u30FC","log_plugin_custom_loaded_count":"\u30AB\u30B9\u30BF\u30E0\u30D7\u30E9\u30B0\u30A4\u30F3 %d \u500B\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u6210\u529F\u3057\u307E\u3057\u305F","log_plugin_dir_not_exist":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u304C\u5B58\u5728\u3057\u307E\u305B\u3093: %s","log_plugin_dir_not_exist_skip_load":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u304C\u5B58\u5728\u3057\u307E\u305B\u3093: %s\u3001\u30AB\u30B9\u30BF\u30E0\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u8AAD\u307F\u8FBC\u307F\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059","log_plugin_disabled":"\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u7121\u52B9\u306B\u3057\u307E\u3057\u305F: %s","log_plugin_enabled":"\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u6709\u52B9\u306B\u3057\u307E\u3057\u305F: %s","log_plugin_loaded_for_book":"\u66F8\u7C4D %s \u306E %s \u30D7\u30E9\u30B0\u30A4\u30F3 %d \u500B\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F","log_plugin_loaded_item":"  - [%s] %s (%s)","log_plugin_read_book_file_failed":"\u66F8\u7C4D\u30D7\u30E9\u30B0\u30A4\u30F3\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557 %s: %v","log_plugin_read_file_failed":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557 %s: %v","log_plugin_scope_load_error":"\u30B9\u30B3\u30FC\u30D7 %s \u306E\u30D7\u30E9\u30B0\u30A4\u30F3\u8AAD\u307F\u8FBC\u307F\u3067\u30A8\u30E9\u30FC: %v","log_plugin_system_disabled_skip_scan":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30B7\u30B9\u30C6\u30E0\u304C\u7121\u52B9\u306E\u305F\u3081\u3001\u30AB\u30B9\u30BF\u30E0\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30B9\u30AD\u30E3\u30F3\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059","log_processing_file":"\u30D5\u30A1\u30A4\u30EB\u3092\u51E6\u7406\u4E2D: %s (\u30D1\u30B9: %s)","log_program_directory":"\u30D7\u30ED\u30B0\u30E9\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA: %s","log_rar_file_extracted":"RAR\u30D5\u30A1\u30A4\u30EB\u89E3\u51CD\u5B8C\u4E86\uFF1A%s \u3092 %s \u306B\u89E3\u51CD","log_received_json_data":"\u8A2D\u5B9A JSON \u66F4\u65B0\u30EA\u30AF\u30A8\u30B9\u30C8\u3092\u53D7\u4FE1","log_received_rescan_message":"\u518D\u30B9\u30AD\u30E3\u30F3\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u53D7\u4FE1: %s","log_remote_book_existence_check_failed":"\u30EA\u30E2\u30FC\u30C8\u66F8\u7C4D\u306E\u5B58\u5728\u78BA\u8A8D\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_remote_book_existence_check_failed_detail":"\u30EA\u30E2\u30FC\u30C8\u66F8\u7C4D\u306E\u5B58\u5728\u78BA\u8A8D\u306B\u5931\u6557 - BookID: %s, RemoteURL: %s, BookPath: %s, \u30A8\u30E9\u30FC: %v","log_remote_file_download_to_cache":"\u30EA\u30E2\u30FC\u30C8\u30D5\u30A1\u30A4\u30EB\u3092\u30AD\u30E3\u30C3\u30B7\u30E5\u306B\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u4E2D: %s -> %s","log_remote_file_open_failed":"\u30EA\u30E2\u30FC\u30C8\u30D5\u30A1\u30A4\u30EB\u306E\u30AA\u30FC\u30D7\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_remote_file_stat_failed":"\u30EA\u30E2\u30FC\u30C8\u30D5\u30A1\u30A4\u30EB\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_remote_comigo_waiting":"\u30EA\u30E2\u30FC\u30C8 Comigo \u306E\u5FDC\u7B54\u5F85\u3061: %s %s (%s)\u3001\u7D4C\u904E %v / \u30BF\u30A4\u30E0\u30A2\u30A6\u30C8 %v","log_remote_pdf_download_on_demand":"\u30EA\u30E2\u30FC\u30C8PDF\u3092\u30AA\u30F3\u30C7\u30DE\u30F3\u30C9\u3067\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u4E2D: %s","log_remote_store_check_book_existence_failed":"\u66F8\u7C4D\u306E\u5B58\u5728\u78BA\u8A8D\u306E\u305F\u3081\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u306B\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_remote_store_connect_failed":"\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u3078\u306E\u63A5\u7D9A\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_requesting_quit_from_systray":"\u30B7\u30B9\u30C6\u30E0\u30C8\u30EC\u30A4\u304B\u3089\u7D42\u4E86\u3092\u8981\u6C42\u3057\u3066\u3044\u307E\u3059","log_rescan_store":"\u66F8\u5EAB\u3092\u518D\u30B9\u30AD\u30E3\u30F3\u4E2D: %s","log_rescan_store_completed_new_books":"\u66F8\u5EAB\u30B9\u30AD\u30E3\u30F3\u5B8C\u4E86\u3001%d \u518A\u306E\u65B0\u898F\u66F8\u7C4D\u3001%d \u518A\u6E1B\u5C11","log_s3_connecting":"S3 \u30B5\u30FC\u30D3\u30B9\u306B\u63A5\u7D9A\u4E2D %s (\u30D0\u30B1\u30C3\u30C8: %s, \u30D7\u30EC\u30D5\u30A3\u30C3\u30AF\u30B9: %s)","log_s3_filesystem_connected":"S3\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F: %s, \u30D9\u30FC\u30B9\u30D1\u30B9: %s","log_save_cover_to_local_error":"SaveCoverToLocal \u30A8\u30E9\u30FC: %s","log_save_file_to_cache_error":"SaveFileToCache \u30A8\u30E9\u30FC: %s","log_savebooks_error":"SaveBooks\u30A8\u30E9\u30FC %s","log_saved_bookmarks_for_book":"%d \u4EF6\u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\uFF08\u66F8\u7C4D: %s\uFF09","log_saved_media_files_for_book":"%d \u4EF6\u306E\u30E1\u30C7\u30A3\u30A2\u30D5\u30A1\u30A4\u30EB\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\uFF08\u66F8\u7C4D: %s\uFF09","log_saving_books_meta_data_to":"\u66F8\u7C4DMetadata\u3092 %s \u306B\u4FDD\u5B58\u4E2D","log_scan_remote_store_start":"\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u306E\u30B9\u30AD\u30E3\u30F3\u3092\u958B\u59CB: %s","log_scan_remote_comigo_progress":"\u30EA\u30E2\u30FC\u30C8 Comigo \u30B9\u30AD\u30E3\u30F3\u9032\u6357: %s\u3001\u53D6\u5F97\u6E08\u307F %d \u518A\u3001\u4FDD\u5B58\u5F85\u3061 %d \u518A\u3001\u6BB5\u968E: %s\u3001\u7D4C\u904E %v","log_scan_start_hint_remote":"\u30B9\u30AD\u30E3\u30F3\u958B\u59CB\uFF1A%s (\u30EA\u30E2\u30FC\u30C8\u30D1\u30B9: %s)","log_scan_subdirectory_error":"\u30B5\u30D6\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u30B9\u30AD\u30E3\u30F3\u30A8\u30E9\u30FC: %v","log_scan_failure_cache_load_failed":"\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scan_failure_cache_recorded":"\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u3092\u8A18\u9332\u3057\u307E\u3057\u305F: %s, \u30A8\u30E9\u30FC: %v","log_scan_failure_cache_retry":"\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u30AD\u30E3\u30C3\u30B7\u30E5\u304C\u7121\u52B9\u306B\u306A\u3063\u305F\u305F\u3081\u518D\u8A66\u884C\u3057\u307E\u3059: %s","log_scan_failure_cache_save_failed":"\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scan_failure_cache_skip":"\u524D\u56DE\u30B9\u30AD\u30E3\u30F3\u306B\u5931\u6557\u3057\u305F\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059: %s, \u524D\u56DE\u30A8\u30E9\u30FC: %s","log_scheduler_create_scheduler_failed":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30E9\u30FC\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scheduler_create_task_failed":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30BF\u30B9\u30AF\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scheduler_stop_old_task_failed":"\u53E4\u3044\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30BF\u30B9\u30AF\u306E\u505C\u6B62\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scheduler_stop_task_failed":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30BF\u30B9\u30AF\u306E\u505C\u6B62\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scheduler_task_execution_completed":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30B9\u30AD\u30E3\u30F3\u30BF\u30B9\u30AF\u306E\u5B9F\u884C\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F","log_scheduler_task_execution_failed":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30B9\u30AD\u30E3\u30F3\u30BF\u30B9\u30AF\u306E\u5B9F\u884C\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_scheduler_task_started":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30B9\u30AD\u30E3\u30F3\u30BF\u30B9\u30AF\u304C\u958B\u59CB\u3055\u308C\u307E\u3057\u305F\u3002\u9593\u9694: %d \u5206","log_scheduler_task_still_running_skip":"\u524D\u306E\u30B9\u30AD\u30E3\u30F3\u30BF\u30B9\u30AF\u304C\u307E\u3060\u5B9F\u884C\u4E2D\u3067\u3059\u3002\u3053\u306E\u30B9\u30AD\u30E3\u30F3\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059","log_scheduler_task_stopped":"\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30B9\u30AD\u30E3\u30F3\u30BF\u30B9\u30AF\u304C\u505C\u6B62\u3057\u307E\u3057\u305F","log_server_action":"\u30B5\u30FC\u30D0\u30FC\u64CD\u4F5C: %v","log_server_action_string":"\u30B5\u30FC\u30D0\u30FC\u64CD\u4F5C: %s","log_server_not_ready_within_timeout":"\u30B5\u30FC\u30D0\u30FC\u304C %v \u4EE5\u5185\u306B\u6E96\u5099\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u304C\u3001\u7D9A\u884C\u3057\u307E\u3059","log_server_shutdown_successfully":"\u30B5\u30FC\u30D0\u30FC\u304C\u6B63\u5E38\u306B\u30B7\u30E3\u30C3\u30C8\u30C0\u30A6\u30F3\u3057\u307E\u3057\u305F\u3002\u30B5\u30FC\u30D0\u30FC\u3092\u8D77\u52D5\u4E2D...\u30DD\u30FC\u30C8 %d ...","log_sftp_filesystem_connected":"SFTP\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F: %s, \u30D9\u30FC\u30B9\u30D1\u30B9: %s","log_skip_scan_path":"\u30B9\u30AD\u30E3\u30F3\u3092\u30B9\u30AD\u30C3\u30D7: %s","log_skip_to_scan_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u30B9\u30AD\u30C3\u30D7: %s\u3001%v","log_skip_to_scan_root_directory":"\u30EB\u30FC\u30C8\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u30B9\u30AD\u30E3\u30F3\u3092\u30B9\u30AD\u30C3\u30D7: %s\u3001%v","log_skip_unsupported_file_type":"\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u306A\u3044\u30D5\u30A1\u30A4\u30EB\u30BF\u30A4\u30D7\u3092\u30B9\u30AD\u30C3\u30D7: %s","log_skipping_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA %s \u3092\u30B9\u30AD\u30C3\u30D7","log_skipping_non_json_file":"\u975EJSON\u30D5\u30A1\u30A4\u30EB %s \u3092\u30B9\u30AD\u30C3\u30D7","log_smb_connecting":"SMB \u30B5\u30FC\u30D0\u30FC\u306B\u63A5\u7D9A\u4E2D %s (\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8: %d\u79D2, \u30E6\u30FC\u30B6\u30FC: %s, \u5171\u6709: %s)","log_smb_filesystem_connected":"SMB\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F: %s, \u30D9\u30FC\u30B9\u30D1\u30B9: %s","log_smb_mount_share":"SMB \u5171\u6709\u3092\u30DE\u30A6\u30F3\u30C8\u4E2D: %s","log_starting_server_on_port":"\u30B5\u30FC\u30D0\u30FC\u3092\u8D77\u52D5\u4E2D...\u30DD\u30FC\u30C8 %d ...","log_starting_tailscale_http_server":"Tailscale HTTP\u30B5\u30FC\u30D0\u30FC\u3092\u8D77\u52D5\u4E2D %s:%d","log_store_url_already_exists":"\u66F8\u5EABURL\u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059: %s","log_string_already_exists":"\u6587\u5B57\u5217 \'%s\' \u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059","log_successfully_loaded_books":"%d \u518A\u306E\u66F8\u7C4D\u3092\u6B63\u5E38\u306B\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F(%s)","log_successfully_saved_books_metadata":"%d \u518A\u306E\u66F8\u7C4DMetadata\u3092 %s \u306B\u6B63\u5E38\u306B\u4FDD\u5B58\u3057\u307E\u3057\u305F","log_syncpage_message_to_flipmode":"SyncPage\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u30DA\u30FC\u30B8\u3081\u304F\u308A\u8AAD\u66F8\u306B\u9001\u4FE1: %v %v","log_syncpage_message_to_scrollmode":"SyncPage\u30E1\u30C3\u30BB\u30FC\u30B8\u3092ScrollMode\u306B\u9001\u4FE1: %v %v","log_tailscale_config_changed_restart":"Tailscale\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u3001Tailscale\u30B5\u30FC\u30D0\u30FC\u3092\u518D\u8D77\u52D5\u3057\u307E\u3059","log_tailscale_disabled_skip_qrcode":"Tailscale\u304C\u7121\u52B9\u306E\u305F\u3081\u3001QR\u30B3\u30FC\u30C9\u8868\u793A\u6A5F\u80FD\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059","log_tailscale_not_yet_fqdn":"Tailscale FQDN\u304C\u307E\u3060\u5229\u7528\u3067\u304D\u307E\u305B\u3093","log_tailscale_server_initialized":"Tailscale\u30B5\u30FC\u30D0\u30FC\u304C\u6B63\u5E38\u306B\u521D\u671F\u5316\u3055\u308C\u307E\u3057\u305F %s:%d","log_tailscale_server_stopped_successfully":"Tailscale\u30B5\u30FC\u30D0\u30FC\u304C\u6B63\u5E38\u306B\u505C\u6B62\u3057\u307E\u3057\u305F","log_tailscale_status_check_exceeded":"Tailscale\u72B6\u614B\u30C1\u30A7\u30C3\u30AF\u306E\u4E0A\u9650\u306B\u9054\u3057\u305F\u305F\u3081\u3001\u3053\u308C\u4EE5\u4E0A\u306E\u30C1\u30A7\u30C3\u30AF\u3092\u505C\u6B62\u3057\u307E\u3059","log_tailscale_status_not_available":"Tailscale\u72B6\u614B\u306F\u307E\u3060\u5229\u7528\u3067\u304D\u307E\u305B\u3093: %v","log_time_elapsed":"\u7D4C\u904E\u6642\u9593: %v","log_timeout_create_filesystem":"\u64CD\u4F5C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF1A\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306E\u4F5C\u6210\u306B30\u79D2\u4EE5\u4E0A\u304B\u304B\u308A\u307E\u3057\u305F","log_timeout_extract_file":"\u64CD\u4F5C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF1A\u30D5\u30A1\u30A4\u30EB\u306E\u62BD\u51FA\u306B30\u79D2\u4EE5\u4E0A\u304B\u304B\u308A\u307E\u3057\u305F","log_timeout_identify_archive_format":"\u64CD\u4F5C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF1A\u30A2\u30FC\u30AB\u30A4\u30D6\u5F62\u5F0F\u306E\u8B58\u5225\u306B30\u79D2\u4EE5\u4E0A\u304B\u304B\u308A\u307E\u3057\u305F","log_timeout_open_file_in_archive":"\u64CD\u4F5C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF1A\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u30D5\u30A1\u30A4\u30EB\u306E\u30AA\u30FC\u30D7\u30F3\u306B30\u79D2\u4EE5\u4E0A\u304B\u304B\u308A\u307E\u3057\u305F","log_timeout_read_file_content":"\u64CD\u4F5C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF1A\u30D5\u30A1\u30A4\u30EB\u5185\u5BB9\u306E\u8AAD\u307F\u8FBC\u307F\u306B30\u79D2\u4EE5\u4E0A\u304B\u304B\u308A\u307E\u3057\u305F","log_to_file":"\u30ED\u30B0\u3092\u30D5\u30A1\u30A4\u30EB\u306B\u8A18\u9332\u3059\u308B","log_to_file_description":"\u30D7\u30ED\u30B0\u30E9\u30E0\u30ED\u30B0\u3092\u30ED\u30FC\u30AB\u30EB\u30D5\u30A1\u30A4\u30EB\u306B\u4FDD\u5B58\u3059\u308B\u304B\u3069\u3046\u304B\u3002\u30C7\u30D5\u30A9\u30EB\u30C8\u3067\u306F\u4FDD\u5B58\u3055\u308C\u307E\u305B\u3093\u3002","log_toml_marshal_error":"toml.Marshal \u30A8\u30E9\u30FC","log_try_delete_cfg_in":"%s \u5185\u306E\u8A2D\u5B9A\u3092\u524A\u9664\u3057\u3088\u3046\u3068\u3057\u3066\u3044\u307E\u3059","log_unknown_config_key":"\u4E0D\u660E\u306A\u8A2D\u5B9A\u30AD\u30FC: %s","log_update_config":"\u8A2D\u5B9A\u3092\u66F4\u65B0: %s","log_update_user_info_current_password":"\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u66F4\u65B0: \u73FE\u5728\u306E\u30D1\u30B9\u30EF\u30FC\u30C9=%s","log_update_user_info_password":"\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u66F4\u65B0: \u30D1\u30B9\u30EF\u30FC\u30C9=%s","log_update_user_info_reenter_password":"\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u66F4\u65B0: \u30D1\u30B9\u30EF\u30FC\u30C9\u518D\u5165\u529B=%s","log_update_user_info_username":"\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u66F4\u65B0: \u30E6\u30FC\u30B6\u30FC\u540D=%s","log_updated_bookmarks_for_book_id":"\u66F8\u7C4DID %s \u306E\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F: %s","log_updated_existing_book":"\u65E2\u5B58\u306E\u66F8\u7C4D\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F: %s %s","log_upload_file_count":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u30D5\u30A1\u30A4\u30EB\u6570: %d","log_upload_invalid_store_path":"\u7121\u52B9\u306A\u66F8\u5EAB\u30D1\u30B9: %s","log_upload_no_store_selected":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u5148\u306E\u66F8\u5EAB\u304C\u9078\u629E\u3055\u308C\u3066\u3044\u307E\u305B\u3093","log_upload_store_path_not_exist":"\u66F8\u5EAB\u30D1\u30B9\u304C\u5B58\u5728\u3057\u307E\u305B\u3093: %s","log_username_or_password_empty":"\u30E6\u30FC\u30B6\u30FC\u540D\u307E\u305F\u306F\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u7A7A\u3067\u3059\u3002\u30C7\u30D5\u30A9\u30EB\u30C8\u306EJWT\u7F72\u540D\u30AD\u30FC\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002","log_using_cached_file":"\u30AD\u30E3\u30C3\u30B7\u30E5\u30D5\u30A1\u30A4\u30EB\u3092\u4F7F\u7528: %s","log_using_port":"\u30DD\u30FC\u30C8\u3092\u4F7F\u7528: %d","log_waiting_for_api_health":"API\u30D8\u30EB\u30B9\u30C1\u30A7\u30C3\u30AF\u30A8\u30F3\u30C9\u30DD\u30A4\u30F3\u30C8\u3092\u5F85\u6A5F\u4E2D...","log_warning_corrupted_json_file":"\u8B66\u544A: \u7834\u640D\u3057\u305FJSON\u30D5\u30A1\u30A4\u30EB %s\u3001\u30B9\u30AD\u30C3\u30D7: %s","log_warning_failed_to_get_executable_path":"\u8B66\u544A: \u5B9F\u884C\u30D5\u30A1\u30A4\u30EB\u30D1\u30B9\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_warning_failed_to_get_homedir":"\u8B66\u544A: \u30DB\u30FC\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u53D6\u5F97\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_webdav_download_range":"\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u7BC4\u56F2: %s [%d-%d]","log_webdav_filesystem_connected":"WebDAV\u30D5\u30A1\u30A4\u30EB\u30B7\u30B9\u30C6\u30E0\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F: %s, \u30D9\u30FC\u30B9\u30D1\u30B9: %s","log_websocket_server_received":"websocket\u30B5\u30FC\u30D0\u30FC\u304C\u53D7\u4FE1: %v","log_working_directory":"\u4F5C\u696D\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA: %s","log_zip_file_extracted":"ZIP\u30D5\u30A1\u30A4\u30EB\u89E3\u51CD\u5B8C\u4E86\uFF1A%s \u3092 %s \u306B\u89E3\u51CD","logging_in":"\u30ED\u30B0\u30A4\u30F3\u4E2D...","login":"\u30ED\u30B0\u30A4\u30F3","login_error_teapot":"\u30B5\u30FC\u30D0\u30FC\u306F\u8A8D\u8A3C\u3092\u5FC5\u8981\u3068\u3057\u307E\u305B\u3093\u3002","login_homepage":"\u30DB\u30FC\u30E0\u30DA\u30FC\u30B8\u3078","close":"\u9589\u3058\u308B","qrcode":"QR\u30B3\u30FC\u30C9","login_failed":"\u30ED\u30B0\u30A4\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30E6\u30FC\u30B6\u30FC\u540D\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044","login_forgot_password_hint":"\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u304A\u5FD8\u308C\u3067\u3059\u304B\uFF1F\u30B7\u30B9\u30C6\u30E0\u7BA1\u7406\u8005\u306B\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044","login_subtitle":"\u30E6\u30FC\u30B6\u30FC\u540D\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044","login_title":"%s \u4E0A\u306E Comigo","logout":"\u30ED\u30B0\u30A2\u30A6\u30C8","long_description":"comigo \u30B7\u30F3\u30D7\u30EB\u306A\u30B3\u30DF\u30C3\u30AF\u30EA\u30FC\u30C0\u30FC","loop_playlist":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u30EB\u30FC\u30D7","manga_mode":"\u30DE\u30F3\u30AC(\u53F3\u5411\u304D)","manual_bookmark":"\u624B\u52D5\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF","margin_bottom_on_scroll_mode":"\u30DA\u30FC\u30B8\u9593\u306E\u4F59\u767D:","max_depth":"\u6700\u5927\u691C\u7D22\u6DF1\u5EA6","max_scan_depth":"\u6700\u5927\u30B9\u30AD\u30E3\u30F3\u6DF1\u5EA6","max_scan_depth_description":"\u30E9\u30A4\u30D6\u30E9\u30EA\u306E\u30EB\u30FC\u30C8\u304B\u3089\u306E\u6700\u5927\u6DF1\u5EA6\u3002-1 \u306F\u7121\u5236\u9650\u3067\u3059\u3002","min_image_num":"\u6700\u4F4E\u679A\u6570","min_image_num_description":"\u672C\u3068\u307F\u306A\u3055\u308C\u308B\u306B\u306F\u3001\u5C11\u306A\u304F\u3068\u3082\u6570\u679A\u306E\u753B\u50CF\u304C\u542B\u307E\u308C\u3066\u3044\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002","min_media_num":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u307E\u305F\u306F\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u672C\u3068\u3057\u3066\u6271\u3046\u6700\u5C0F\u30E1\u30C7\u30A3\u30A2\u6570","mosaic":"\u30E2\u30B6\u30A4\u30AF","msg_login_settings_updated":"\u30ED\u30B0\u30A4\u30F3\u8A2D\u5B9A\u3092\u5909\u66F4\u3057\u307E\u3057\u305F\u3002","next":"\u6B21\u3078","next_book":"\u6B21\u306E\u672C","no_available_stores":"\u5229\u7528\u53EF\u80FD\u306A\u66F8\u5EAB\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u8A2D\u5B9A\u3067\u66F8\u5EAB\u30D1\u30B9\u3092\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044","no_books_library_path_notice":"\u95B2\u89A7\u53EF\u80FD\u306A\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u30E9\u30A4\u30D6\u30E9\u30EA\u30D1\u30B9\u3092\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30B9\u30AD\u30E3\u30F3\u5B8C\u4E86\u5F8C\u3001\u30DA\u30FC\u30B8\u306F\u81EA\u52D5\u7684\u306B\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u307E\u3059\u3002","no_config_file_to_delete_in_path":"\u9078\u629E\u3057\u305F\u30D1\u30B9\u306B\u306F\u524A\u9664\u3067\u304D\u308B\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308A\u307E\u305B\u3093\u3002","no_pages_in_pdf":"PDF\u5185\u306B\u30DA\u30FC\u30B8\u304C\u3042\u308A\u307E\u305B\u3093","no_pattern":"\u7121\u5730","no_reading_history":"\u8AAD\u66F8\u5C65\u6B74\u304C\u3042\u308A\u307E\u305B\u3093","no_tui":"TUI \u30E2\u30FC\u30C9\u3092\u8D77\u52D5\u305B\u305A\u3001\u901A\u5E38\u306E\u30B5\u30FC\u30D3\u30B9\u30E2\u30FC\u30C9\u3067\u5B9F\u884C\u3057\u307E\u3059","temp_reader_mode":"\u8A2D\u5B9A\u306E\u8AAD\u307F\u66F8\u304D\u3092\u7701\u7565\u3002\u65E2\u5B58\u30D5\u30A1\u30A4\u30EB\u306E\u307F\u306E\u5F15\u6570\u3067 --config \u304C\u306A\u3051\u308C\u3070\u81EA\u52D5\u9069\u7528\u3002\u672C\u306E\u7D22\u5F15\u306F\u4FDD\u5B58\u3059\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059","not_a_valid_zip_file":"\u6709\u52B9\u306AZIP\u30D5\u30A1\u30A4\u30EB\u3067\u306F\u3042\u308A\u307E\u305B\u3093\uFF1A","not_connected":"\u672A\u63A5\u7D9A","not_support_fullscreen":"\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u306F\u30D5\u30EB\u30B9\u30AF\u30EA\u30FC\u30F3\u3092\u30B5\u30DD\u30FC\u30C8\u3057\u3066\u3044\u307E\u305B\u3093","ok":"OK","open_browser":"\u30D6\u30E9\u30A6\u30B6\u30FC\u3092\u958B\u304F\uFF08Windows=true\uFF09","open_browser_description":"windows\u306E\u30C7\u30D5\u30A9\u30EB\u30C8\u306Ftrue\u3001\u305D\u306E\u4ED6\u306E\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0\u306E\u30C7\u30D5\u30A9\u30EB\u30C8\u306Ffalse\u3002","open_browser_error":"\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u304F\u3053\u3068\u304C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002","open_browser_label":"\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u304F","open_in_new_tab":"\u65B0\u3057\u3044\u30BF\u30D6\u3067\u958B\u304F","other_information":"\u305D\u306E\u4ED6\u60C5\u5831","other_settings":"\u305D\u306E\u4ED6\u306E\u8A2D\u5B9A","page":"\u30DA\u30FC\u30B8","password":"\u30D1\u30B9\u30EF\u30FC\u30C9","password_login_always_enabled":"\u30A2\u30AB\u30A6\u30F3\u30C8\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u3067\u30ED\u30B0\u30A4\u30F3","password_login_always_enabled_description":"\u30E6\u30FC\u30B6\u30FC\u540D\u3068\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u4E21\u65B9\u3092\u8A2D\u5B9A\u3059\u308B\u3068\u3001\u30DA\u30FC\u30B8\u3068 API \u306E\u30ED\u30B0\u30A4\u30F3\u4FDD\u8B77\u304C\u81EA\u52D5\u7684\u306B\u6709\u52B9\u306B\u306A\u308A\u307E\u3059\u3002","passwords_not_match":"\u5165\u529B\u3057\u305F2\u3064\u306E\u30D1\u30B9\u30EF\u30FC\u30C9\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002","path_not_exist":"\u6307\u5B9A\u3055\u308C\u305F\u30D1\u30B9\u306F\u5B58\u5728\u3057\u307E\u305B\u3093","pause":"\u4E00\u6642\u505C\u6B62","play":"\u518D\u751F","play_failed":"\u518D\u751F\u306B\u5931\u6557\u3057\u307E\u3057\u305F","player_autoplay_help":"\u6B21\u3092\u81EA\u52D5\u518D\u751F\uFF0F\u30EB\u30FC\u30D7\u518D\u751F\u306E\u6A5F\u80FD\u306B\u306F\u3001\u30D6\u30E9\u30A6\u30B6\u3067\u30E1\u30C7\u30A3\u30A2\u518D\u751F\u306E\u8A31\u53EF\u304C\u5FC5\u8981\u3067\u3059\u3002\u30E2\u30D0\u30A4\u30EB\u7AEF\u672B\u3067\u306F\u7701\u96FB\u529B\u3084\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u5236\u9650\u306B\u3088\u308A\u52D5\u4F5C\u3057\u306A\u3044\u3053\u3068\u3082\u3042\u308A\u307E\u3059\u3002","playlist":"\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8","please_delete_other_config_first":"\u4ED6\u306E\u5834\u6240\u306E\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u3092\u5148\u306B\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002","plugin_enable":"\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u6709\u52B9\u306B\u3059\u308B","plugin_name_auto_flip":"\u81EA\u52D5\u3081\u304F\u308A\u30D7\u30E9\u30B0\u30A4\u30F3","plugin_name_auto_scroll":"\u81EA\u52D5\u30B9\u30AF\u30ED\u30FC\u30EB\u30D7\u30E9\u30B0\u30A4\u30F3","plugin_name_clock":"\u6642\u8A08\u30D7\u30E9\u30B0\u30A4\u30F3","plugin_name_comigo_xyz":"Comigo.xyz\u30D7\u30E9\u30B0\u30A4\u30F3","plugin_name_sample":"\u30B5\u30F3\u30D7\u30EB\u30D7\u30E9\u30B0\u30A4\u30F3","plugin_name_sketch_practice":"\u30B9\u30B1\u30C3\u30C1\u7DF4\u7FD2\u30D7\u30E9\u30B0\u30A4\u30F3","plugins_config":"\u30D7\u30E9\u30B0\u30A4\u30F3\u30B7\u30B9\u30C6\u30E0","port":"\u30B5\u30FC\u30D3\u30B9\u30DD\u30FC\u30C8","port_busy":"%v \u30DD\u30FC\u30C8\u304C\u5360\u6709\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u30E9\u30F3\u30C0\u30E0\u30DD\u30FC\u30C8\u3092\u8A66\u3057\u307E\u3059","port_change_hint":"\u30DD\u30FC\u30C8\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3002\u307E\u3082\u306A\u304F\u65B0\u3057\u3044\u30DD\u30FC\u30C8\u3078\u79FB\u52D5\u3057\u307E\u3059\u3002","port_description":"Web \u30B5\u30FC\u30D3\u30B9 \u30DD\u30FC\u30C8\u3002","port443_busy_disable_auto_tls":"\u30DD\u30FC\u30C8 443 \u304C\u4F7F\u7528\u4E2D\u306E\u305F\u3081\u3001Auto TLS \u3092\u7121\u52B9\u5316\u3057\u307E\u3059\u3002","portable_binary_scope":"\u5F53\u8A72\u30D0\u30A4\u30CA\u30EA\u306B\u5BFE\u3057\u3066\u6709\u52B9\uFF08\u30DD\u30FC\u30BF\u30D6\u30EB\u30E2\u30FC\u30C9\uFF09","portrait_width_percent":"\u7E26\u753B\u9762\u5E45\uFF08\u30D1\u30FC\u30BB\u30F3\u30C8\uFF09","previous":"\u524D\u3078","previous_book":"\u524D\u306E\u672C","qrcode_lan_sharing_disabled_hint":"LAN \u5171\u6709\u3092\u6709\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6709\u52B9\u3067\u306A\u3044\u5834\u5408\u3001QR \u30B3\u30FC\u30C9\u3092\u8AAD\u307F\u53D6\u3063\u3066\u3082\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3002","program_directory":"\u30D7\u30ED\u30B0\u30E9\u30E0\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA","prompt_set_password":"\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044","prompt_set_username":"\u30E6\u30FC\u30B6\u30FC\u540D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044","re_enter_password_label":"\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u518D\u5165\u529B","read":"\u65E2\u8AAD","read_link":"\u30EA\u30F3\u30AF\u3092\u8AAD\u3080","read_only_mode":"\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u30E2\u30FC\u30C9","read_only_mode_description":"\u73FE\u5728\u306F\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u30E2\u30FC\u30C9\u306E\u305F\u3081\u3001Web\u4E0A\u3067\u306E\u8A2D\u5B9A\u5909\u66F4\u3084\u30D5\u30A1\u30A4\u30EB\u306E\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u306F\u3067\u304D\u307E\u305B\u3093\u3002","reader_archive_failed":"\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F","reader_archive_ready":"\u5727\u7E2E\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F","reader_choose_another_file":"\u518D\u9078\u629E","reader_first_file_only":"\u8907\u6570\u306E\u30D5\u30A1\u30A4\u30EB\u304C\u9078\u629E\u3055\u308C\u307E\u3057\u305F\u3002\u6700\u521D\u306E\u30D5\u30A1\u30A4\u30EB\u306E\u307F\u958B\u304D\u307E\u3059\u3002","reader_image_files_title":"{{count}} \u500B\u306E\u753B\u50CF\u30D5\u30A1\u30A4\u30EB","reader_images_ready":"\u753B\u50CF\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F","reader_install_pwa_app":"PWA\u30A2\u30D7\u30EA\u3068\u3057\u3066\u8FFD\u52A0","reader_loading_wasm":"\u30ED\u30FC\u30AB\u30EB\u5C55\u958B\u30B3\u30A2\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...","reader_no_images_found":"\u8AAD\u3081\u308B\u753B\u50CF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","reader_pdf_ready":"PDF\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F","reader_pwa_already_installed":"\u3053\u306E\u30DA\u30FC\u30B8\u306F\u3059\u3067\u306BPWA\u30A2\u30D7\u30EA\u3068\u3057\u3066\u5B9F\u884C\u3055\u308C\u3066\u3044\u307E\u3059","reader_pwa_install_completed":"PWA\u30A2\u30D7\u30EA\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F","reader_pwa_install_ready":"PWA\u30A2\u30D7\u30EA\u3068\u3057\u3066\u8FFD\u52A0\u3067\u304D\u307E\u3059","reader_pwa_install_unavailable":"\u30D6\u30E9\u30A6\u30B6\u306E\u8FFD\u52A0\u753B\u9762\u306F\u307E\u3060\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u30D6\u30E9\u30A6\u30B6\u306E\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u30A2\u30D7\u30EA\u3092\u8FFD\u52A0\u3059\u308B\u304B\u3001\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u5F8C\u306B\u518D\u8A66\u884C\u3059\u308B\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002","reader_reading_archive":"\u5727\u7E2E\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...","reader_select_archive":"\u30ED\u30FC\u30AB\u30EB\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u629E","reader_select_archive_hint":"\u8907\u6570\u753B\u50CF\u3092\u9078\u629E\u3067\u304D\u307E\u3059\u3002ZIP/CBZ/RAR/CBR/EPUB/PDF \u3092\u8907\u6570\u9078\u629E\u3057\u305F\u5834\u5408\u306F\u6700\u521D\u306E\u30D5\u30A1\u30A4\u30EB\u306E\u307F\u958B\u304D\u307E\u3059\u3002\u30D5\u30A1\u30A4\u30EB\u306F\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3055\u308C\u307E\u305B\u3093","reader_settings":"\u8A2D\u5B9A","user_manual":"\u30E6\u30FC\u30B6\u30FC\u30DE\u30CB\u30E5\u30A2\u30EB","electron_open_external":"\u30D6\u30E9\u30A6\u30B6\u3067\u958B\u304F","open_external_browser":"\u5916\u90E8\u30D6\u30E9\u30A6\u30B6\u3067\u958B\u304F","electron_open_settings":"\u30A2\u30D7\u30EA\u8A2D\u5B9A","reader_title":"\u30ED\u30FC\u30AB\u30EB\u8AAD\u66F8","reading_history":"\u8AAD\u66F8\u5C65\u6B74","reading_progress_page":"\u8AAD\u66F8\u9032\u6357\uFF08\u6570\u5B57\uFF09","reading_progress_percent":"\u8AAD\u66F8\u9032\u6357\uFF08\uFF05\uFF09","reading_url_maybe":"\u8AAD\u66F8\u30EA\u30F3\u30AF\uFF1A","register_context_menu":"\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3092\u767B\u9332\uFF08Comigo\u3067\u958B\u304F\uFF09","register_file_association":"\u5727\u7E2E\u30D5\u30A1\u30A4\u30EB\u306E\u95A2\u9023\u4ED8\u3051\u3092\u767B\u9332\uFF08\u5019\u88DC\u3068\u3057\u3066\u8FFD\u52A0\uFF09","register_folder_context_menu":"\u30D5\u30A9\u30EB\u30C0\u30FC\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3092\u767B\u9332\uFF08Comigo\u3067\u958B\u304F\uFF09","remote_access":"\u30EA\u30E2\u30FC\u30C8\u30A2\u30AF\u30BB\u30B9","rescan_all_stores":"\u518D\u30B9\u30AD\u30E3\u30F3","rescan_store":"\u66F8\u5EAB\u30B9\u30AD\u30E3\u30F3","rescan_store_in_progress":"\u66F8\u5EAB\u3092\u30B9\u30AD\u30E3\u30F3\u3057\u3066\u3044\u307E\u3059\u3002\u304A\u5F85\u3061\u304F\u3060\u3055\u3044...","rescan_store_added":"{0} \u518A\u5897\u3048\u307E\u3057\u305F","rescan_store_added_removed":"{0} \u518A\u8FFD\u52A0\u3001{1} \u518A\u6E1B\u308A\u307E\u3057\u305F","rescan_store_no_change":"\u518A\u6570\u306B\u5909\u5316\u306F\u3042\u308A\u307E\u305B\u3093","rescan_store_removed":"{0} \u518A\u6E1B\u308A\u307E\u3057\u305F","rescan_store_success":"\u66F8\u5EAB\u306E\u30B9\u30AD\u30E3\u30F3\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002{0} \u518A\u306E\u65B0\u3057\u3044\u66F8\u7C4D\u304C\u8FFD\u52A0\u3055\u308C\u3001{1} \u518A\u6E1B\u5C11\u3057\u307E\u3057\u305F","reset_local_settings":"\u30EA\u30FC\u30C0\u30FC\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8","save":"\u4FDD\u5B58","save_config_success":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u306E\u4FDD\u5B58\u306B\u6210\u529F\u3057\u307E\u3057\u305F\uFF01","save_success_hint":"\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002","saving":"\u4FDD\u5B58\u4E2D...","scan_error":"\u30B9\u30AD\u30E3\u30F3\u30A8\u30E9\u30FC\uFF1A","scan_pdf":"PDF\u3092\u30B9\u30AD\u30E3\u30F3\u3059\u308B\uFF1A","scan_start_hint":"\u30B9\u30AD\u30E3\u30F3\u958B\u59CB\uFF1A","scroll_wheel_flip":"\u30DB\u30A4\u30FC\u30EB\u30DA\u30FC\u30B8\u3081\u304F\u308A","search_books_placeholder":"\u6587\u5B57\u3092\u5165\u529B\u3057\u3066\u691C\u7D22","search_button":"\u691C\u7D22","search_no_result":"\u4E00\u81F4\u3059\u308B\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F","search_result_title":"\u691C\u7D22\u7D50\u679C(x%v)","search_result_title_with_keyword":"\u691C\u7D22\uFF1A%s (x%v)","select_store_to_operate":"\u64CD\u4F5C\u3059\u308B\u66F8\u5EAB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044","select_store_folder":"\u30E9\u30A4\u30D6\u30E9\u30EA\u30D5\u30A9\u30EB\u30C0\u30FC\u3092\u9078\u629E","select_upload_target_store":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u5148\u306E\u66F8\u5EAB\u3092\u9078\u629E","selected_file":"\u9078\u629E\u3055\u308C\u305F\u30D5\u30A1\u30A4\u30EB","same_level_book_selector":"\u540C\u968E\u5C64\u306E\u672C\u3092\u5207\u308A\u66FF\u3048","self_upgrade_flag":"comigo.xyz \u7D4C\u7531\u3067 GitHub \u306E\u6700\u65B0\u7248\u3092\u78BA\u8A8D\u3057\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9","service_status":"\u30B5\u30FC\u30D3\u30B9\u72B6\u614B","service_version":"\u30B5\u30FC\u30D3\u30B9\u30D0\u30FC\u30B8\u30E7\u30F3","settings_custom_theme":"\u30C6\u30FC\u30DE\u8A2D\u5B9A","settings_custom_theme_background_color":"\u80CC\u666F\u8272","settings_custom_theme_component_color":"\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8\u8272","settings_custom_theme_desc":"\u30C6\u30FC\u30DE\u30AB\u30E9\u30FC\u8A2D\u5B9A\u306F\u73FE\u5728\u306E\u30D6\u30E9\u30A6\u30B6\u306B\u306E\u307F\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002\u5185\u8535\u30C6\u30FC\u30DE\u307E\u305F\u306F\u30AB\u30B9\u30BF\u30E0\u30C6\u30FC\u30DE\u3092\u9078\u629E\u3067\u304D\u307E\u3059\u3002","settings_custom_theme_not_active":"\u73FE\u5728\u306E\u30C6\u30FC\u30DE\u306F custom \u3067\u306F\u306A\u3044\u305F\u3081\u3001\u5185\u8535\u306E\u8272\u8A2D\u5B9A\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002","settings_custom_theme_pattern":"\u80CC\u666F\u30D1\u30BF\u30FC\u30F3","settings_custom_theme_selector":"\u30C6\u30FC\u30DE\u9078\u629E","settings_custom_theme_text_color":"\u6587\u5B57\u8272","settings_extra":"\u5B9F\u9A13\u7684\u6A5F\u80FD","settings_log_sse_closed":"\u63A5\u7D9A\u304C\u9589\u3058\u3089\u308C\u307E\u3057\u305F","settings_log_sse_connected":"\u30ED\u30B0\u30B5\u30FC\u30D0\u30FC\u306B\u63A5\u7D9A\u3057\u307E\u3057\u305F","settings_log_sse_retrying":"\u518D\u63A5\u7D9A\u4E2D...","settings_log_title":"\u30EA\u30A2\u30EB\u30BF\u30A4\u30E0\u30B5\u30FC\u30D0\u30FC\u30ED\u30B0","settings_network":"\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u8A2D\u5B9A","settings_page":"\u8A2D\u5B9A\u30DA\u30FC\u30B8","settings_stores":"\u66F8\u5EAB\u8A2D\u5B9A","short_description":"\u30B7\u30F3\u30D7\u30EB\u306A\u30B3\u30DF\u30C3\u30AF\u30D6\u30C3\u30AF\u30EA\u30FC\u30C0\u30FC\u3067\u3059\u3002","show_file_icon":"\u30D5\u30A1\u30A4\u30EB\u30A2\u30A4\u30B3\u30F3","show_filename":"\u30D5\u30A1\u30A4\u30EB\u540D\u3092\u8868\u793A","show_page_num":"\u30DA\u30FC\u30B8\u756A\u53F7\u3092\u8868\u793A","shutdown_hint":"\u7D42\u4E86\u51E6\u7406\u4E2D\u3002\u518D\u5EA6Ctrl+C\u3067\u5F37\u5236\u7D42\u4E86\u3057\u307E\u3059\u3002","simplify_filename":"\u30D5\u30A1\u30A4\u30EB\u540D\u3092\u7C21\u7565\u5316","single_page_mode":"\u30B7\u30F3\u30B0\u30EB\u30DA\u30FC\u30B8","single_page_width":"\u30B7\u30F3\u30B0\u30EB\u30DA\u30FC\u30B8\u5E45:","sketch_practice_countdown":"\u30AB\u30A6\u30F3\u30C8\u30C0\u30A6\u30F3","sketch_practice_pause":"\u30B9\u30B1\u30C3\u30C1\u7DF4\u7FD2\u3092\u4E00\u6642\u505C\u6B62","sketch_practice_start":"\u30B9\u30B1\u30C3\u30C1\u7DF4\u7FD2\u3092\u958B\u59CB","skip_and_load_full":"\u65E2\u8AAD\u30DA\u30FC\u30B8\u304C\u8AAD\u307F\u8FBC\u307E\u308C\u3066\u3044\u307E\u305B\u3093\uFF08\u6700\u521D\u306E %d \u30DA\u30FC\u30B8\uFF09\u3001\u4E0B\u306E\u30DC\u30BF\u30F3\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u3059\u3079\u3066\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3059","skip_path":"\u30B9\u30AD\u30C3\u30D7\u30D1\u30B9\uFF1A","sort_by_filename":"\u30D5\u30A1\u30A4\u30EB\u540D\u9806 (A-Z)","sort_by_filename_reverse":"\u30D5\u30A1\u30A4\u30EB\u540D\u9806 (Z-A)","sort_by_filesize":"\u30D5\u30A1\u30A4\u30EB\u30B5\u30A4\u30BA\u9806 (\u5927\u2192\u5C0F)","sort_by_filesize_reverse":"\u30D5\u30A1\u30A4\u30EB\u30B5\u30A4\u30BA\u9806 (\u5C0F\u2192\u5927)","sort_by_last_read":"\u6700\u8FD1\u8AAD\u3093\u3060\u9806","sort_by_modify_time":"\u66F4\u65B0\u65E5\u6642\u9806 (\u65B0\u2192\u65E7)","sort_by_modify_time_reverse":"\u66F4\u65B0\u65E5\u6642\u9806 (\u65E7\u2192\u65B0)","start_clear_file":"- \u4E00\u6642\u30D5\u30A9\u30EB\u30C0\u306E\u6383\u9664\u3092\u958B\u59CB\u3057\u307E\u3059 -","store_not_exists":"\u66F8\u5EAB\u30D1\u30B9\u304C\u5B58\u5728\u3057\u307E\u305B\u3093","store_urls":"\u30E9\u30A4\u30D6\u30E9\u30EA\u30D5\u30A9\u30EB\u30C0\u30FC","store_urls_description":"\u66F8\u5EAB\u30D5\u30A9\u30EB\u30C0\u3002\u7D76\u5BFE\u30D1\u30B9\u3068\u76F8\u5BFE\u30D1\u30B9\u306B\u5BFE\u5FDC\u3002\u76F8\u5BFE\u30D1\u30B9\u306F\u73FE\u5728\u306E\u4F5C\u696D\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u57FA\u6E96\u3068\u3057\u307E\u3059\u3002<br>\u5BFE\u5FDC\u3059\u308B\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u306E\u5F62\u5F0F\uFF1A<br>Comigo \u30B5\u30FC\u30D3\u30B9\uFF1Ahttps://comigo.xyz/ \u306E\u3088\u3046\u306A URL\u3002\u69CB\u6587\uFF1Ahttp://host[:port][/base] \u307E\u305F\u306F https://user:pass@host/base<br>SFTP\uFF1Asftp://user:pass@192.168.1.1:22/some/path<br>SMB\uFF1Asmb://guest@192.168.1.1:445/some/path<br>WebDAV\uFF1Awebdav://host/path\u3001dav://host/path\u3001davs://host/path","store_validation_failed":"\u7121\u52B9\u306A\u66F8\u5EAB\u30D1\u30B9","submit":"\u9001\u4FE1","supported_scan_file_formats":"\u30B9\u30AD\u30E3\u30F3\u5BFE\u5FDC\u30D5\u30A1\u30A4\u30EB\u5F62\u5F0F","supported_scan_file_formats_description":"\u30D5\u30A1\u30A4\u30EB\u3092\u30B9\u30AD\u30E3\u30F3\u3059\u308B\u3068\u304D\u306B\u3001\u305D\u308C\u3092\u30B9\u30AD\u30C3\u30D7\u3059\u308B\u304B\u3001\u30D6\u30C3\u30AF\u51E6\u7406\u306E\u30D5\u30A1\u30A4\u30EB\u306E\u63A5\u5C3E\u8F9E\u3068\u3057\u3066\u30AB\u30A6\u30F3\u30C8\u3059\u308B\u304B\u3092\u6C7A\u5B9A\u3059\u308B\u305F\u3081\u306B\u4F7F\u7528\u3055\u308C\u307E\u3059\u3002","support_media_type":"\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u308B\u753B\u50CF\u30D5\u30A1\u30A4\u30EB","support_media_type_description":"\u5727\u7E2E\u30D1\u30C3\u30B1\u30FC\u30B8\u3092\u30B9\u30AD\u30E3\u30F3\u3059\u308B\u3068\u304D\u306B\u753B\u50CF\u306E\u6570\u3092\u30AB\u30A6\u30F3\u30C8\u3059\u308B\u305F\u3081\u306B\u4F7F\u7528\u3055\u308C\u308B\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u306E\u63A5\u5C3E\u8F9E","swipe_turn":"\u30B9\u30EF\u30A4\u30D7\u30DA\u30FC\u30B8\u9001\u308A","switch":"\u5207\u308A\u66FF\u3048","sync_page":"\u30EA\u30E2\u30FC\u30C8\u8AAD\u66F8\u540C\u671F","systray_check_upgrade":"\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8D77\u52D5","systray_check_upgrade_tooltip":"comigo.xyz \u3067\u65B0\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u78BA\u8A8D\u3057\u3001\u3042\u308C\u3070\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u3066\u518D\u8D77\u52D5\u3057\u307E\u3059","systray_config_directory":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA","systray_config_directory_tooltip":"\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u958B\u304F","systray_copy_url":"\u8AAD\u66F8URL\u3092\u30B3\u30D4\u30FC","systray_copy_url_tooltip":"\u8AAD\u66F8URL\u3092\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC","wails_systray_show":"Comigo \u3092\u958B\u304F","wails_systray_show_tooltip":"Comigo \u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u958B\u304F","wails_delete_file":"\u5143\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664","wails_delete_file_confirm_button":"\u30B7\u30B9\u30C6\u30E0\u306E\u30B4\u30DF\u7BB1\u306B\u79FB\u52D5","wails_delete_file_confirm_message":"\u3053\u306E\u672C\u306E\u5143\u30D5\u30A1\u30A4\u30EB\u3092\u30B7\u30B9\u30C6\u30E0\u306E\u30B4\u30DF\u7BB1\u306B\u79FB\u52D5\u3057\u307E\u3059\u304B\uFF1F","wails_delete_file_confirm_title":"\u5143\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664","wails_delete_file_failed":"\u5143\u30D5\u30A1\u30A4\u30EB\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F","wails_delete_file_not_allowed":"\u3053\u306E\u672C\u306F\u5143\u30D5\u30A1\u30A4\u30EB\u306E\u524A\u9664\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093","wails_delete_file_success":"\u30B7\u30B9\u30C6\u30E0\u306E\u30B4\u30DF\u7BB1\u306B\u79FB\u52D5\u3057\u307E\u3057\u305F","wails_delete_file_unsupported":"\u3053\u306E\u30B7\u30B9\u30C6\u30E0\u3067\u306F\u30B4\u30DF\u7BB1\u3078\u306E\u79FB\u52D5\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093","systray_disable_tailscale":"Tailscale\u3092\u7121\u52B9\u5316","systray_enable_tailscale":"Tailscale\u3092\u6709\u52B9\u5316","systray_extra":"\u305D\u306E\u4ED6","systray_extra_tooltip":"\u305D\u306E\u4ED6\u306E\u9023\u643A\u6A5F\u80FD","systray_language":"\u8A00\u8A9E\u5207\u308A\u66FF\u3048","systray_language_en":"English","systray_language_en_tooltip":"\u82F1\u8A9E\u306B\u5207\u308A\u66FF\u3048","systray_language_ja":"\u65E5\u672C\u8A9E","systray_language_ja_tooltip":"\u65E5\u672C\u8A9E\u306B\u5207\u308A\u66FF\u3048","systray_language_tooltip":"\u30A4\u30F3\u30BF\u30FC\u30D5\u30A7\u30FC\u30B9\u8A00\u8A9E\u3092\u5207\u308A\u66FF\u3048","systray_language_zh":"\u4E2D\u6587","systray_language_zh_tooltip":"\u4E2D\u56FD\u8A9E\u306B\u5207\u308A\u66FF\u3048","systray_open_browser":"\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u304F","systray_open_browser_tooltip":"\u30D6\u30E9\u30A6\u30B6\u3067Comigo\u3092\u958B\u304F","systray_open_directory":"\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u958B\u304F","systray_open_directory_tooltip":"\u95A2\u9023\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u958B\u304F","systray_project":"Comigo \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u30DA\u30FC\u30B8","systray_project_tooltip":"Comigo \u306E GitHub \u30EA\u30DD\u30B8\u30C8\u30EA\u3092\u958B\u304F","systray_quit":"\u7D42\u4E86","systray_quit_tooltip":"Comigo\u3092\u7D42\u4E86","systray_toggle_tailscale_tooltip":"Tailscale\u72B6\u614B\u3092\u5207\u308A\u66FF\u3048","systray_tooltip":"Comigo \u30B3\u30DF\u30C3\u30AF\u30EA\u30FC\u30C0\u30FC","tailscale_auth_key":"Tailscale\u81EA\u52D5\u8A8D\u8A3C\u30AD\u30FC","tailscale_auth_key_description":"Tailscale\u306E\u81EA\u52D5\u8A8D\u8A3C\u30AD\u30FC\uFF08TS_AUTHKEY\uFF09\u3002\u30D6\u30E9\u30A6\u30B6\u306E\u306A\u3044\u74B0\u5883\u3067\u8A8D\u8A3C\u3092\u884C\u3046\u305F\u3081\u306B\u4F7F\u7528\u3057\u307E\u3059\u3002","tailscale_auth_url_is":"Tailscale\u30B5\u30FC\u30D0\u30FC\u3092\u8D77\u52D5\u3059\u308B\u306B\u306F\u3001TS_AUTHKEY\u3092\u8A2D\u5B9A\u3057\u305F\u72B6\u614B\u3067\u518D\u8D77\u52D5\u3059\u308B\u304B\u3001 \u8A8D\u8A3CURL\u306B\u30A2\u30AF\u30BB\u30B9\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A","remote_tailcat":"\u30EA\u30E2\u30FC\u30C8\u63A5\u7D9A\uFF08Tailcat\uFF09","remote_tailscale":"\u30EA\u30E2\u30FC\u30C8\u63A5\u7D9A\uFF08Tailscale\uFF09","device_name_description":"Tailcat \u3068 Tailscale \u3067\u5171\u901A\u306E\u540D\u524D\u3067\u3059\u3002\u7A7A\u6B04\u3067\u306F\u30B7\u30B9\u30C6\u30E0\u306E\u30DB\u30B9\u30C8\u540D\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002\u5909\u66F4\u3059\u308B\u3068\u63A5\u7D9A\u4E2D\u306E\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u306B\u518D\u63A5\u7D9A\u3057\u307E\u3059\u3002","device_name":"\u7AEF\u672B\u540D","tailcat_generate":"\u9375\u3092\u751F\u6210","tailcat_admin":"Tailcat \u7BA1\u7406\u8005\u6A29\u9650","tailcat_leader":"\u4E3B\u30CE\u30FC\u30C9","tailcat_backup":"\u5F85\u6A5F\u7BA1\u7406\u8005","tailcat_searching":"\u7BA1\u7406\u8005\u3092\u691C\u7D22\u4E2D","tailcat_blocked":"\u3053\u306E\u7AEF\u672B\u306F\u30D6\u30ED\u30C3\u30AF\u3055\u308C\u3066\u3044\u307E\u3059","tailcat_kick":"\u9000\u51FA\u3055\u305B\u308B","tailcat_unblock":"\u30D6\u30ED\u30C3\u30AF\u89E3\u9664","tailcat_remove":"\u3053\u306E\u7AEF\u672B\u3092\u9000\u51FA\u3055\u305B\u3001\u73FE\u5728\u306E\u8B58\u5225\u9375\u3067\u306E\u518D\u53C2\u52A0\u3092\u62D2\u5426\u3057\u307E\u3059\u304B\uFF1F","tailcat_hint":"\u4FE1\u983C\u3067\u304D\u308B\u7AEF\u672B\u3067\u540C\u3058\u30E9\u30F3\u30C0\u30E0\u306A\u9375\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002\u7BA1\u7406\u8005\u3092\u5C11\u306A\u304F\u3068\u3082 1 \u53F0\u6709\u52B9\u306B\u3057\u307E\u3059\u3002\u53C2\u52A0\u9806\u306B\u5F15\u304D\u7D99\u304E\u307E\u3059\u3002\u4E2D\u7D99\u5730\u57DF\u306F\u7AEF\u672B\u3054\u3068\u306B\u9078\u3079\u307E\u3059\u3002","tailcat_ready":"\u6E96\u5099\u5B8C\u4E86","tailcat_port_error":"\u30DD\u30FC\u30C8\u304C\u7121\u52B9\u304B\u4F7F\u7528\u4E2D\u3067\u3059\u3002\u5225\u306E\u30DD\u30FC\u30C8\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailcat_lan":"LAN \u5171\u6709","tailcat_lan_confirm":"LAN \u5185\u306E\u307B\u304B\u306E\u7AEF\u672B\u3082\u95B2\u89A7\u3067\u304D\u307E\u3059\u3002\u76F8\u624B\u5074\u306E\u30ED\u30B0\u30A4\u30F3\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailcat_port":"\u30ED\u30FC\u30AB\u30EB\u30DD\u30FC\u30C8","tailcat_retry":"\u518D\u63A5\u7D9A","tailcat_store_in_use":"\u5148\u306B\u3053\u306E\u30DD\u30FC\u30C8\u3092\u4F7F\u7528\u4E2D\u306E\u30E9\u30A4\u30D6\u30E9\u30EA\u3092\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailcat_direct":"\u76F4\u63A5\u63A5\u7D9A","enable_tailcat":"Tailcat \u3092\u6709\u52B9\u306B\u3059\u308B","tailcat_key":"\u5171\u6709\u9375\uFF0816 \u6587\u5B57\u4EE5\u4E0A\uFF09","tailcat_show":"\u9375\u3092\u8868\u793A","tailcat_hide":"\u9375\u3092\u96A0\u3059","tailcat_copy_key":"\u9375\u3092\u30B3\u30D4\u30FC","tailcat_key_denied":"\u9375\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002\u30DB\u30B9\u30C8\u7AEF\u672B\u3067\u64CD\u4F5C\u3059\u308B\u304B\u3001\u30ED\u30B0\u30A4\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailcat_region":"\u4E2D\u7D99\u5730\u57DF","tailcat_save":"Tailcat \u8A2D\u5B9A\u3092\u4FDD\u5B58","tailcat_starting":"Tailcat \u3092\u8D77\u52D5\u4E2D","tailcat_waiting":"\u63A5\u7D9A\u5F85\u3061","tailcat_failed":"\u8D77\u52D5\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u3092\u78BA\u8A8D\u3057\u3066\u518D\u5EA6\u6709\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailcat_invalid":"16 \u6587\u5B57\u4EE5\u4E0A\u306E\u9375\u3068\u4E2D\u7D99\u5730\u57DF\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailscale_port":"Tailscale\u5F85\u3061\u53D7\u3051\u30DD\u30FC\u30C8","tailscale_port_description":"Tailscale\u306E\u5F85\u3061\u53D7\u3051\u30DD\u30FC\u30C8\u3067\u3059\u3002\u30C7\u30D5\u30A9\u30EB\u30C8\u306F443\u3067\u3001\u81EA\u52D5\u7684\u306BTLS\u304C\u6709\u52B9\u306B\u306A\u308A\u307E\u3059\u3002","tailscale_reading_url":"Tailscale\u8AAD\u66F8\u30EA\u30F3\u30AF\uFF1A","tailscale_settings_submitted_check_status":"Tailscale\u306E\u8A2D\u5B9A\u3092\u9001\u4FE1\u3057\u307E\u3057\u305F\u3002Tailscale\u306E\u30B9\u30C6\u30FC\u30BF\u30B9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tailscale_status":"Tailscale\u30B9\u30C6\u30FC\u30BF\u30B9","temp_folder_error":"\u4E00\u6642\u30D5\u30A9\u30EB\u30C0\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002","temp_folder_path":"\u30AD\u30E3\u30C3\u30B7\u30E5\u30D5\u30A9\u30EB\u30C0\u30FC\uFF1A","theme_option_cmyk":"\u30B7\u30FC\u30A8\u30E0\u30EF\u30A4\u30B1\u30FC","theme_option_coffee":"\u30B3\u30FC\u30D2\u30FC","theme_option_cupcake":"\u30AB\u30C3\u30D7\u30B1\u30FC\u30AD","theme_option_custom":"\u30AB\u30B9\u30BF\u30E0","theme_option_cyberpunk":"\u30B5\u30A4\u30D0\u30FC\u30D1\u30F3\u30AF","theme_option_dark":"\u30C0\u30FC\u30AF","theme_option_dracula":"\u30C9\u30E9\u30AD\u30E5\u30E9","theme_option_halloween":"\u30CF\u30ED\u30A6\u30A3\u30F3","theme_option_light":"\u30E9\u30A4\u30C8","theme_option_red_white_game":"\u7D05\u767D\u30B2\u30FC\u30E0","theme_option_nord":"\u30CE\u30EB\u30C9","theme_option_random":"\u30E9\u30F3\u30C0\u30E0\u30C6\u30FC\u30DE","theme_option_retro":"\u30EC\u30C8\u30ED","theme_option_valentine":"\u30D0\u30EC\u30F3\u30BF\u30A4\u30F3","theme_option_winter":"\u30A6\u30A3\u30F3\u30BF\u30FC","timeout":"\u30ED\u30B0\u30A4\u30F3 Cookie/JWT \u306E\u6709\u52B9\u671F\u9593\uFF08\u5206\uFF09","timeout_description":"\u30ED\u30B0\u30A4\u30F3 Cookie \u3068 JWT \u306E\u6709\u52B9\u671F\u9593\uFF08\u5206\uFF09\u3002\u30B9\u30AD\u30E3\u30F3\u3084\u901A\u4FE1\u306E\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002","timeout_label":"\u6709\u52B9\u671F\u9650","timeout_limit_for_scan":"\u30B9\u30AD\u30E3\u30F3 / \u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u306E\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8","timeout_limit_for_scan_description":"\u30D5\u30A1\u30A4\u30EB\u306E\u30B9\u30AD\u30E3\u30F3\u3084\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u306E\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\uFF08\u79D2\uFF09\u3002\u3053\u306E\u6642\u9593\u3092\u8D85\u3048\u308B\u3068\u73FE\u5728\u306E\u30D5\u30A1\u30A4\u30EB\u307E\u305F\u306F\u30EA\u30E2\u30FC\u30C8\u8981\u6C42\u3092\u4E2D\u6B62\u3057\u307E\u3059\u3002\u65E2\u5B9A\u5024\u306F20\u79D2\u3067\u3059\u3002","tls_crt":"TLS/SSL \u8A3C\u660E\u66F8\u30D5\u30A1\u30A4\u30EB\u30D1\u30B9","tls_enable":"HTTPS \u3092\u6709\u52B9\u5316\u3002--tls-crt \u3068 --tls-key \u306E\u4E21\u65B9\u304C\u5FC5\u8981","tls_key":"TLS/SSL \u30AD\u30FC\u30D5\u30A1\u30A4\u30EB\u30D1\u30B9","tui_backend_failed":"\u30D0\u30C3\u30AF\u30A8\u30F3\u30C9\u306E\u8D77\u52D5\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30ED\u30B0\u30D1\u30CD\u30EB\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tui_btn_copy_url":"URL\u3092\u30B3\u30D4\u30FC","tui_btn_open_browser":"\u30ED\u30FC\u30AB\u30EB\u3067\u958B\u304F","tui_btn_terminal_reader":"\u7AEF\u672B\u3067\u8AAD\u3080","tui_controls_hint":"Enter/Space: \u7AEF\u672B\u3067\u8AAD\u3080, Backspace: \u623B\u308B, Tab: \u30D5\u30A9\u30FC\u30AB\u30B9\u5207\u66FF, c \u753B\u50CF/ANSI","tui_cover_disabled":"\u8868\u7D19\u30D7\u30EC\u30D3\u30E5\u30FC\u306F\u7121\u52B9\u3067\u3059","tui_cover_loading":"\u8868\u7D19\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...","tui_cover_no_selection":"\u66F8\u7C4D\u304C\u9078\u629E\u3055\u308C\u3066\u3044\u307E\u305B\u3093","tui_cover_too_small":"\u30D7\u30EC\u30D3\u30E5\u30FC\u9818\u57DF\u304C\u8DB3\u308A\u307E\u305B\u3093","tui_copy_failed":"\u30B3\u30D4\u30FC\u306B\u5931\u6557: %s","tui_current_size":"\u73FE\u5728\u306E\u30B5\u30A4\u30BA: %dx%d","tui_entered_sub_shelf":"\u30B5\u30D6\u672C\u68DA\u306B\u5165\u308A\u307E\u3057\u305F: %s","tui_go_back":"\u524D\u306B\u623B\u308B","tui_image_mode_ansi_enabled":"ANSI \u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u3057\u305F","tui_image_mode_incompatible":"\u73FE\u5728\u306E\u30BF\u30FC\u30DF\u30CA\u30EB\u306F\u4E92\u63DB\u6027\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u5225\u306E\u30BF\u30FC\u30DF\u30CA\u30EB\u306B\u5207\u308A\u66FF\u3048\u308B\u304B\u8A2D\u5B9A\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tui_image_mode_native_enabled":"\u753B\u50CF\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u3057\u305F: %s","tui_log_scrolling":"-- \u30B9\u30AF\u30ED\u30FC\u30EB\u4E2D %d/%d --","tui_mode_flip":"\u30DA\u30FC\u30B8\u3081\u304F\u308A","tui_mode_scroll":"\u30B9\u30AF\u30ED\u30FC\u30EB","tui_modal_ok":"OK","tui_modal_title_notice":"\u901A\u77E5","tui_no_logs":"\u30ED\u30B0\u304C\u3042\u308A\u307E\u305B\u3093","tui_no_shelf_content":"\u66F8\u7C4D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","tui_no_url_available":"\u5229\u7528\u53EF\u80FD\u306A URL \u304C\u3042\u308A\u307E\u305B\u3093","tui_open_browser_failed":"\u30D6\u30E9\u30A6\u30B6\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: %s","tui_opened_url":"\u958B\u304D\u307E\u3057\u305F: %s","tui_opening_url":"\u958B\u3044\u3066\u3044\u307E\u3059: %s","tui_page_count":"%d \u30DA\u30FC\u30B8","tui_panel_log":"\u30ED\u30B0","tui_panel_preview":"\u30D7\u30EC\u30D3\u30E5\u30FC","tui_panel_shelf":"\u672C\u68DA","tui_path_prefix":"\u30D1\u30B9: ","tui_qr_gen_failed":"QR\u30B3\u30FC\u30C9\u751F\u6210\u306B\u5931\u6557","tui_qr_selected":"\u9078\u629E\u4E2D: %s","tui_qr_shelf_url":"\u672C\u68DA URL:","tui_qr_unavailable":"QR\u30B3\u30FC\u30C9\u306F\u5229\u7528\u3067\u304D\u307E\u305B\u3093","tui_readable_books_count":"\u8AAD\u3081\u308B\u66F8\u7C4D %d \u518A","tui_root_dir":"\u30EB\u30FC\u30C8","tui_service_started":"ComiGo \u30B5\u30FC\u30D3\u30B9\u304C\u8D77\u52D5\u3057\u307E\u3057\u305F\u3002\u672C\u68DA\u3068\u30ED\u30B0\u306F\u7D99\u7D9A\u7684\u306B\u66F4\u65B0\u3055\u308C\u307E\u3059\u3002","tui_shelf_empty":"\u672C\u68DA\u306F\u7A7A\u3067\u3059","tui_shelf_empty_hint":"\u30B9\u30AD\u30E3\u30F3\u306E\u5B8C\u4E86\u3092\u5F85\u3064\u304B\u3001\u66F8\u5EAB\u30D1\u30B9\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tui_shelf_not_initialized":"\u672C\u68DA\u306F\u672A\u521D\u671F\u5316\u3067\u3059","tui_shelf_waiting_hint":"\u30B9\u30AD\u30E3\u30F3\u5B8C\u4E86\u5F8C\u306B\u30C8\u30C3\u30D7\u672C\u68DA\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002","tui_shelf_waiting_init":"\u672C\u68DA\u306E\u521D\u671F\u5316\u3092\u5F85\u3063\u3066\u3044\u307E\u3059...","tui_starting_service":"ComiGo \u30B5\u30FC\u30D3\u30B9\u3092\u8D77\u52D5\u4E2D...","tui_status_failed":"\u8D77\u52D5\u5931\u6557","tui_status_running":"\u5B9F\u884C\u4E2D","tui_status_starting":"\u8D77\u52D5\u4E2D","tui_sub_shelf_items":"\u30B5\u30D6\u672C\u68DA | %d \u500B","tui_sub_shelf_no_content":"\u73FE\u5728\u306E\u30B5\u30D6\u672C\u68DA\u306B\u8868\u793A\u3067\u304D\u308B\u30B3\u30F3\u30C6\u30F3\u30C4\u304C\u3042\u308A\u307E\u305B\u3093","tui_sub_shelf_not_found":"\u30B5\u30D6\u672C\u68DA\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","tui_tag_back":"[\u623B\u308B]","tui_tag_book":"[\u66F8\u7C4D]","tui_tag_group":"[\u30B5\u30D6]","tui_tag_store":"[\u66F8\u5EAB]","tui_terminal_too_small":"\u30BF\u30FC\u30DF\u30CA\u30EB\u304C\u5C0F\u3055\u3059\u304E\u307E\u3059\u3002%dx%d \u4EE5\u4E0A\u306B\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044\u3002","tui_terminal_reader_auto_hint":"\u81EA\u52D5 %d\u79D2  +/- \u9593\u9694\u8ABF\u6574  a \u505C\u6B62  f \u5168\u753B\u9762  c \u753B\u50CF/ANSI  q \u623B\u308B","tui_terminal_reader_auto_interval":"\u81EA\u52D5\u30DA\u30FC\u30B8\u9001\u308A\u9593\u9694: %d \u79D2","tui_terminal_reader_auto_reached_end":"\u6700\u5F8C\u306E\u30DA\u30FC\u30B8\u306B\u5230\u9054\u3057\u305F\u305F\u3081\u3001\u81EA\u52D5\u30DA\u30FC\u30B8\u9001\u308A\u3092\u505C\u6B62\u3057\u307E\u3057\u305F","tui_terminal_reader_auto_started":"\u81EA\u52D5\u30DA\u30FC\u30B8\u9001\u308A\u3092\u958B\u59CB: %d \u79D2","tui_terminal_reader_auto_stopped":"\u81EA\u52D5\u30DA\u30FC\u30B8\u9001\u308A\u3092\u505C\u6B62\u3057\u307E\u3057\u305F","tui_terminal_reader_hint":"\u4E0A/\u5DE6/PgUp \u524D\u3078  \u4E0B/\u53F3/PgDn/Space \u6B21\u3078  f \u5168\u753B\u9762  a \u81EA\u52D5  c \u753B\u50CF/ANSI  q \u623B\u308B","tui_terminal_reader_loading":"\u30DA\u30FC\u30B8\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...","tui_terminal_reader_no_book":"\u7AEF\u672B\u3067\u8AAD\u3080\u66F8\u7C4D\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044","tui_terminal_reader_no_pages":"\u3053\u306E\u66F8\u7C4D\u306B\u306F\u8868\u793A\u3067\u304D\u308B\u30DA\u30FC\u30B8\u304C\u3042\u308A\u307E\u305B\u3093","tui_terminal_reader_page_missing":"\u30DA\u30FC\u30B8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","tui_type_audio":"\u97F3\u58F0","tui_type_html":"HTML \u30D5\u30A1\u30A4\u30EB","tui_type_raw":"\u751F\u30D5\u30A1\u30A4\u30EB","tui_type_video":"\u52D5\u753B","tui_url_copied":"URL \u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F: %s","type_or_paste_content":"\u5165\u529B\u307E\u305F\u306F\u8CBC\u308A\u4ED8\u3051","ui_suggest_reload_default":"\u30B5\u30FC\u30D0\u30FC\u5074\u306E\u30C7\u30FC\u30BF\u304C\u66F4\u65B0\u3055\u308C\u307E\u3057\u305F\u3002\u6700\u65B0\u306E\u753B\u9762\u3092\u898B\u308B\u305F\u3081\u306B\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u307E\u3059\u304B\uFF1F","ui_suggest_reload_reason_auto_library_rescan_done":"\u5B9A\u671F\u30B9\u30AD\u30E3\u30F3\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u306F\u81EA\u52D5\u7684\u306B\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u307E\u3059\u3002","ui_suggest_reload_reason_debug_toggle":"\u30C7\u30D0\u30C3\u30B0\u30E2\u30FC\u30C9\u304C\u5207\u308A\u66FF\u308F\u308A\u307E\u3057\u305F\u3002\u95A2\u9023\u8A2D\u5B9A\u3092\u8868\u793A\u3059\u308B\u305F\u3081\u306B\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u307E\u3059\u304B\uFF1F","ui_suggest_reload_reason_library_rescan_done":"\u30E9\u30A4\u30D6\u30E9\u30EA\u306E\u30B9\u30AD\u30E3\u30F3\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u306F\u81EA\u52D5\u7684\u306B\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u307E\u3059\u3002","ui_suggest_reload_reason_login_settings_changed":"\u30ED\u30B0\u30A4\u30F3\u8A2D\u5B9A\u304C\u66F4\u65B0\u3055\u308C\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u307E\u3059\u304B\uFF1F","ui_suggest_reload_reason_plugins_changed":"\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u72B6\u614B\u304C\u5909\u308F\u308A\u307E\u3057\u305F\u3002\u53CD\u6620\u306E\u305F\u3081\u306B\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u307E\u3059\u304B\uFF1F","ui_suggest_reload_reason_server_config_changed":"\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u307E\u305F\u306F\u30B5\u30FC\u30D0\u30FC\u8A2D\u5B9A\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u307E\u3059\u304B\uFF1F","ui_suggest_reload_reason_single_store_rescan_done":"\u3053\u306E\u30E9\u30A4\u30D6\u30E9\u30EA\u306E\u518D\u30B9\u30AD\u30E3\u30F3\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u306F\u81EA\u52D5\u7684\u306B\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u307E\u3059\u3002","unable_to_extract_images_from_pdf":"PDF\u304B\u3089\u753B\u50CF\u3092\u62BD\u51FA\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002","unknown":"\u4E0D\u660E","unregister_context_menu":"\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3092\u524A\u9664\uFF08Comigo\u3067\u958B\u304F\uFF09","unregister_file_association":"\u5727\u7E2E\u30D5\u30A1\u30A4\u30EB\u306E\u95A2\u9023\u4ED8\u3051\u3092\u89E3\u9664","unregister_folder_context_menu":"\u30D5\u30A9\u30EB\u30C0\u30FC\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3092\u524A\u9664\uFF08Comigo\u3067\u958B\u304F\uFF09","unsupported_file_type":"\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u306A\u3044\u30D5\u30A1\u30A4\u30EB\u30BF\u30A4\u30D7\uFF1A","upgrade_already_latest":"\u3059\u3067\u306B\u6700\u65B0\u3067\u3059\uFF08\u30ED\u30FC\u30AB\u30EB %s\u3001\u30EA\u30E2\u30FC\u30C8 %s\uFF09\u3002","upgrade_archive_unsupported":"\u672A\u5BFE\u5FDC\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u5F62\u5F0F: %s","upgrade_binary_not_found":"\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u306B comi / comi.exe \u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002","upgrade_checking_release":"\u6700\u65B0\u30EA\u30EA\u30FC\u30B9\u3092\u78BA\u8A8D\u3057\u3066\u3044\u307E\u3059\u2026","upgrade_download_failed":"\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u306B\u5931\u6557: %v","upgrade_downloading":"\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u4E2D: %s","upgrade_extract_failed":"\u5C55\u958B\u306B\u5931\u6557: %v","upgrade_fetch_release_failed":"\u30EA\u30EA\u30FC\u30B9\u60C5\u5831\u306E\u53D6\u5F97\u306B\u5931\u6557: %v","upgrade_http_status":"\u30EA\u30AF\u30A8\u30B9\u30C8\u5931\u6557: HTTP %s","upgrade_invalid_version_compare":"\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u6BD4\u8F03\u3067\u304D\u307E\u305B\u3093\uFF08\u30ED\u30FC\u30AB\u30EB %q\u3001\u30EA\u30E2\u30FC\u30C8 %q\uFF09\u3002\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u307E\u3059\u3002","upgrade_new_version":"\u65B0\u30D0\u30FC\u30B8\u30E7\u30F3 %s\uFF08\u73FE\u5728 %s\uFF09\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u307E\u3059\u2026","upgrade_no_matching_asset":"\u3053\u306E\u74B0\u5883\u5411\u3051\u306E\u30D1\u30C3\u30B1\u30FC\u30B8\u304C\u30EA\u30EA\u30FC\u30B9\u306B\u3042\u308A\u307E\u305B\u3093\uFF08%s\uFF09\u3002","upgrade_replace_failed":"\u5B9F\u884C\u30D5\u30A1\u30A4\u30EB\u306E\u7F6E\u304D\u63DB\u3048\u306B\u5931\u6557: %v","upgrade_success":"\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u5B8C\u4E86\u3002\u65B0\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u4F7F\u3046\u306B\u306F\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002","upgrade_tray_dmg_failed":"macOS \u30C7\u30A3\u30B9\u30AF\u30A4\u30E1\u30FC\u30B8\u306E\u51E6\u7406\u306B\u5931\u6557: %v","upgrade_tray_failed":"\u30C8\u30EC\u30A4\u7248\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u306B\u5931\u6557: %v","upgrade_tray_no_asset":"\u3053\u306E\u74B0\u5883\u5411\u3051\u306E\u30C8\u30EC\u30A4\u7248\u30A4\u30F3\u30B9\u30C8\u30FC\u30E9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002","upgrade_tray_restart_failed":"\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u5F8C\u306E\u518D\u8D77\u52D5\u306B\u5931\u6557: %v","upgrade_unsupported_arch":"\u3053\u306E OS/\u30A2\u30FC\u30AD\u30C6\u30AF\u30C1\u30E3\u3067\u306F self-upgrade \u306B\u672A\u5BFE\u5FDC\u3067\u3059: %s/%s","err_remote_comigo_unsupported_version":"\u30EA\u30E2\u30FC\u30C8 Comigo \u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u300C%s\u300D\u306F\u30B5\u30DD\u30FC\u30C8\u5BFE\u8C61\u5916\u3067\u3059\u3002%s \u4EE5\u964D\u306B\u66F4\u65B0\u3057\u3066\u304F\u3060\u3055\u3044\u3002","upload_disable_hint":"\u30D5\u30A1\u30A4\u30EB\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6A5F\u80FD\u306F\u7121\u52B9\u3067\u3059","upload_create_file_failed":"\u30D5\u30A1\u30A4\u30EB %s \u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093","upload_file_too_large":"\u30D5\u30A1\u30A4\u30EB %s \u306F\u30B5\u30A4\u30BA\u5236\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059","upload_file_type_not_allowed":"\u30D5\u30A1\u30A4\u30EB\u30BF\u30A4\u30D7\u306F\u8A31\u53EF\u3055\u308C\u3066\u3044\u307E\u305B\u3093: %s (\u30BF\u30A4\u30D7: %s)","upload_failed_network_error":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u30A8\u30E9\u30FC","upload_file":"\u30D5\u30A1\u30A4\u30EB\u3092\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9","upload_no_files":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3055\u308C\u305F\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308A\u307E\u305B\u3093","upload_open_file_failed":"\u30D5\u30A1\u30A4\u30EB %s \u3092\u958B\u3051\u307E\u305B\u3093","upload_page":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u30DA\u30FC\u30B8","upload_parse_form_failed":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u30D5\u30A9\u30FC\u30E0\u306E\u89E3\u6790\u306B\u5931\u6557\u3057\u307E\u3057\u305F","upload_save_database_failed":"\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","upload_save_file_failed":"\u30D5\u30A1\u30A4\u30EB %s \u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093","upload_scan_failed":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u30B9\u30AD\u30E3\u30F3\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","uploading":"\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u4E2D...","use_cache":"\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u30AD\u30E3\u30C3\u30B7\u30E5","use_cache_description":"\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u89E3\u51CD\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002\u30C7\u30D5\u30A9\u30EB\u30C8\u3067\u306F\u7121\u52B9\u3067\u3059\u3002","username":"\u30E6\u30FC\u30B6\u30FC\u540D","value_already_exists_do_not_add_again":"\u3053\u306E\u5024\u306F\u3059\u3067\u306B\u5B58\u5728\u3057\u307E\u3059\u3002\u91CD\u8907\u3057\u3066\u8FFD\u52A0\u3057\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002","verify_link":"\u8A8D\u8A3C\u30EA\u30F3\u30AF","view_all_reading_history":"\u3059\u3079\u3066\u306E\u8AAD\u66F8\u5C65\u6B74\u3092\u8868\u793A","webp_setting_error":"webp\u4FDD\u5B58\u30A8\u30E9\u30FC","webp_setting_save_completed":"webp\u8A2D\u5B9A\u306E\u4FDD\u5B58\u306B\u6210\u529F\u3057\u307E\u3057\u305F\u3002","websocket_error":"websocket\u30A8\u30E9\u30FC\uFF1A","width_use_fixed_value":"\u6A2A\u5E45: \u56FA\u5B9A\u5024","width_use_percent":"\u6A2A\u5E45: \u30D1\u30FC\u30BB\u30F3\u30C6\u30FC\u30B8","working_directory":"\u4F5C\u696D\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA","zip_encode":"ZIP\u30D5\u30A1\u30A4\u30EB\u306E\u30A8\u30F3\u30B3\u30FC\u30C9\u3092\u624B\u52D5\u6307\u5B9A\uFF08gbk, shiftjis\u306A\u3069\uFF09","zip_file_text_encoding":"UTF-8\u3067\u306F\u3042\u308A\u307E\u305B\u3093","zip_file_text_encoding_description":"UTF-8 \u4EE5\u5916\u306E ZIP \u30D5\u30A1\u30A4\u30EB\u540D\u306E\u6587\u5B57\u30B3\u30FC\u30C9\uFF08\u4F8B: gbk\u3001shiftjis\uFF09\u3002\u5909\u66F4\u3059\u308B\u3068\u30ED\u30FC\u30AB\u30EB\u306E ZIP \u672C\u3092\u518D\u30B9\u30AD\u30E3\u30F3\u3057\u307E\u3059\u3002","server_control":"\u30B5\u30FC\u30D0\u30FC\u7BA1\u7406","online_users":"\u30AA\u30F3\u30E9\u30A4\u30F3\u30E6\u30FC\u30B6\u30FC","online_devices":"\u30AA\u30F3\u30E9\u30A4\u30F3\u7AEF\u672B","active_connections":"\u63A5\u7D9A\u6570","server_books":"\u66F8\u7C4D\u6570","server_version":"\u30D0\u30FC\u30B8\u30E7\u30F3","server_refresh":"\u72B6\u614B\u3092\u66F4\u65B0","server_restart":"\u30B5\u30FC\u30D0\u30FC\u3092\u518D\u8D77\u52D5","server_restarting":"\u518D\u8D77\u52D5\u3057\u3066\u3044\u307E\u3059\u2026","server_receive_rate":"\u53D7\u4FE1\u901F\u5EA6","server_send_rate":"\u9001\u4FE1\u901F\u5EA6","server_received":"\u7D2F\u8A08\u53D7\u4FE1","server_sent":"\u7D2F\u8A08\u9001\u4FE1","server_traffic_total":"\u4ECA\u56DE\u306E\u901A\u4FE1\u91CF","server_traffic_description":"\u30D7\u30ED\u30BB\u30B9\u8D77\u52D5\u5F8C\u306E HTTP \u672C\u6587\u306E\u901A\u4FE1\u91CF\u3067\u3059\u3002\u518D\u8D77\u52D5\u3067\u30EA\u30BB\u30C3\u30C8\u3055\u308C\u3001\u901F\u5EA6\u306F\u76F4\u8FD15\u79D2\u306E\u5E73\u5747\u3067\u3059\u3002","server_copy_url":"\u95B2\u89A7URL\u3092\u30B3\u30D4\u30FC","server_show_qr":"\u95B2\u89A7QR\u30B3\u30FC\u30C9","server_check_update":"\u66F4\u65B0\u3092\u78BA\u8A8D","server_release_page":"\u30EA\u30EA\u30FC\u30B9\u30DA\u30FC\u30B8","server_update_unchecked":"\u66F4\u65B0\u306F\u672A\u78BA\u8A8D","server_update_unknown":"\u958B\u767A\u7248\u3092\u6BD4\u8F03\u3067\u304D\u307E\u305B\u3093","server_update_available":"\u66F4\u65B0\u304C\u3042\u308A\u307E\u3059","server_update_latest":"\u6700\u65B0\u3067\u3059","server_url_copied":"\u95B2\u89A7URL\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F","server_copy_failed":"\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002URL\u3092\u624B\u52D5\u3067\u30B3\u30D4\u30FC\u3057\u3066\u304F\u3060\u3055\u3044","no_default_library":"\u65E2\u5B9A\u306E\u66F8\u5EAB\u3092\u81EA\u52D5\u8FFD\u52A0\u3057\u306A\u3044","autostart_label":"\u81EA\u52D5\u8D77\u52D5","autostart_description":"\u30E6\u30FC\u30B6\u30FC\u306E\u30ED\u30B0\u30A4\u30F3\u6642\u306B\u3053\u306E Comigo \u3092\u8D77\u52D5\u3057\u307E\u3059\u3002\u5909\u66F4\u3057\u3066\u3082\u73FE\u5728\u306E\u8AAD\u66F8\u306F\u4E2D\u65AD\u3057\u307E\u305B\u3093\u3002","autostart_unavailable":"\u81EA\u52D5\u8D77\u52D5\u306E\u72B6\u614B\u3092\u53D6\u5F97\u3067\u304D\u306A\u3044\u304B\u3001\u30E6\u30FC\u30B6\u30FC\u30B5\u30FC\u30D3\u30B9\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093\u3002","autostart_failed":"\u81EA\u52D5\u8D77\u52D5\u306E\u8A2D\u5B9A\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002","cli_run":"Comigo \u3092\u30D5\u30A9\u30A2\u30B0\u30E9\u30A6\u30F3\u30C9\u3067\u5B9F\u884C","cli_start":"Comigo \u3092\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u3067\u8D77\u52D5\uFF08\u5225\u540D\uFF1Ago\uFF09","cli_stop":"CLI \u30D7\u30ED\u30BB\u30B9\u3092\u505C\u6B62\u3002\u8907\u6570\u4E00\u81F4\u3057\u305F\u5834\u5408\u306F1\u3064\u307E\u305F\u306F\u3059\u3079\u3066\u3092\u9078\u629E","cli_reload":"TOML \u304B\u3089\u8A2D\u5B9A\u3092\u518D\u8AAD\u307F\u8FBC\u307F\uFF08--config \u3067\u5BFE\u8C61\u306E\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u6307\u5B9A\uFF09","cli_upgrade":"Comigo \u3092\u6700\u65B0\u7248\u306B\u66F4\u65B0","cli_version":"\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u8868\u793A","cli_start_failed":"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u8D77\u52D5\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002%s \u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A%v","cli_started":"Comigo \u306F\u6E96\u5099\u5B8C\u4E86\u3057\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u3067\u7A3C\u50CD\u4E2D\uFF08PID %d\u3001\u5B9F\u969B\u306E\u30DD\u30FC\u30C8 %d\uFF09\u3002\u95B2\u89A7 URL: %s\u3002\u30ED\u30B0: %s","cli_not_running":"\u5B9F\u884C\u4E2D\u306E Comigo \u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093","cli_stop_timeout":"Comigo \u306E\u505C\u6B62\u5F85\u6A5F\u304C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u3057\u307E\u3057\u305F","cli_reload_no_config":"\u518D\u8AAD\u307F\u8FBC\u307F\u3059\u308B\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308A\u307E\u305B\u3093\u3002--config \u3067 TOML \u30D5\u30A1\u30A4\u30EB\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044","err_tls_certificate_required":"TLS \u306B\u306F\u6709\u52B9\u306A\u8A3C\u660E\u66F8\u3068\u79D8\u5BC6\u9375\u306E\u4E21\u65B9\u304C\u5FC5\u8981\u3067\u3059\u3002","err_auto_tls_requirements":"\u81EA\u52D5 TLS \u306B\u306F\u6709\u52B9\u306A\u30C9\u30E1\u30A4\u30F3\u3068 LAN \u30A2\u30AF\u30BB\u30B9\u304C\u5FC5\u8981\u3067\u3059\u3002\u72EC\u81EA TLS \u3068\u306F\u4F75\u7528\u3067\u304D\u307E\u305B\u3093\u3002","cli_multiple_processes":"\u8907\u6570\u306E\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u304C\u5B9F\u884C\u4E2D\u3067\u3059\u3002--port \u3067\u8D77\u52D5\u6642\u306E\u30DD\u30FC\u30C8\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002","cli_flags_scope":"\u8D77\u52D5\u30AA\u30D7\u30B7\u30E7\u30F3\u306F run/start \u307E\u305F\u306F\u65E2\u5B9A\u306E\u8D77\u52D5\u306B\u9069\u7528\u3055\u308C\u307E\u3059\u3002stop \u306F\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u307E\u305F\u3044\u3067\u672C\u6A5F\u306E CLI \u30D7\u30ED\u30BB\u30B9\u3092\u8868\u793A\u3057\u3001--config \u3068 --port \u3067\u5BFE\u8C61\u3092\u7D5E\u308A\u8FBC\u3081\u307E\u3059\u3002reload \u306F --config \u3067\u8A2D\u5B9A\u3092\u6307\u5B9A\u3057\u3001\u8907\u6570\u4E00\u81F4\u3057\u305F\u5834\u5408\u306F --port \u3067\u8D77\u52D5\u6642\u306E\u30DD\u30FC\u30C8\u3092\u9078\u629E\u3057\u307E\u3059\u3002","cli_process_commands_only":"\u30D7\u30ED\u30BB\u30B9\u64CD\u4F5C\u306E start/go\u30FBstop\u30FBreload \u306F comi CLI \u306E\u307F\u3067\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002","cli_status":"\u672C\u6A5F\u306E CLI \u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u3068\u540C\u540D\u5019\u88DC\u306E PID\u30FB\u72B6\u614B\u30FB\u30DD\u30FC\u30C8\u3092\u8868\u793A\uFF08\u5225\u540D\uFF1Als\u3001ps\uFF09","cli_status_running":"\u7A3C\u50CD\u4E2D\uFF08PID %d\u3001\u5B9F\u969B\u306E\u30DD\u30FC\u30C8 %d\uFF09\u3002\u95B2\u89A7 URL: %s","cli_status_process":"\u540D\u524D\u306E\u307F\u4E00\u81F4\uFF08PID %d\uFF09\u3002\u5F85\u53D7\u30DD\u30FC\u30C8: %s\uFF08Comigo \u3067\u3042\u308B\u3053\u3068\u3068\u95B2\u89A7\u30B5\u30FC\u30D3\u30B9\u306E\u6E96\u5099\u5B8C\u4E86\u306F\u672A\u78BA\u8A8D\uFF09","cli_status_no_listener":"\u5F85\u53D7\u30DD\u30FC\u30C8\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093","cli_status_ports_unavailable":"\u53D6\u5F97\u4E0D\u53EF\uFF08\u6A29\u9650\u4E0D\u8DB3\u307E\u305F\u306F\u975E\u5BFE\u5FDC\u306E\u74B0\u5883\uFF09","cli_status_scan_failed":"\u672C\u6A5F\u306E\u30D7\u30ED\u30BB\u30B9\u3092\u5217\u6319\u3067\u304D\u307E\u305B\u3093: %v","cli_status_details":"comi status\u3001comi ls\u3001comi ps \u306F\u540C\u3058\u52D5\u4F5C\u3067\u3059\u3002\u8A2D\u5B9A\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u3092\u307E\u305F\u3044\u3067\u691C\u7D22\u3057\u3001--config \u3068 --port \u3067\u306F\u7D5E\u308A\u8FBC\u307F\u307E\u305B\u3093\u3002\u81EA\u8EAB\u306E PID \u3068\u3001\u30B3\u30DE\u30F3\u30C9\u30E9\u30A4\u30F3\u304B\u3089\u8B58\u5225\u3067\u304D\u308B\u7167\u4F1A\u30FB\u30D8\u30EB\u30D7\u30FB\u7BA1\u7406\u30B3\u30DE\u30F3\u30C9\u306F\u9664\u5916\u3057\u307E\u3059\u3002\u30ED\u30FC\u30AB\u30EB\u7BA1\u7406\u30C1\u30E3\u30CD\u30EB\u306E\u30C8\u30FC\u30AF\u30F3\u3068 PID \u3067\u78BA\u8A8D\u3057\u305F\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u306F\u3001\u518D\u8AAD\u307F\u8FBC\u307F\u5F8C\u3082\u73FE\u5728\u306E\u95B2\u89A7\u30DD\u30FC\u30C8\u3068 URL \u3092\u8868\u793A\u3057\u307E\u3059\u3002\u6B8B\u7559\u72B6\u614B\u30D5\u30A1\u30A4\u30EB\u306F\u7A3C\u50CD\u4E2D\u3068\u307F\u306A\u3057\u307E\u305B\u3093\u3002\u305D\u308C\u4EE5\u5916\u306E comi / comi.exe \u3068\u3044\u3046\u540D\u524D\u306E\u30D7\u30ED\u30BB\u30B9\u306F\u672A\u78BA\u8A8D\u306E\u5019\u88DC\u3068\u3057\u3066\u3001OS \u304B\u3089\u53D6\u5F97\u3067\u304D\u308B TCP \u5F85\u53D7\u30DD\u30FC\u30C8\u3092\u8868\u793A\u3057\u307E\u3059\uFF08\u5185\u90E8\u7BA1\u7406\u7528\u30DD\u30FC\u30C8\u3092\u542B\u3080\u5834\u5408\u304C\u3042\u308A\u307E\u3059\uFF09\u3002\u540D\u524D\u306E\u4E00\u81F4\u3060\u3051\u3067\u306F Comigo \u3068\u65AD\u5B9A\u3067\u304D\u305A\u3001stop \u3067\u3053\u308C\u3089\u306E\u5019\u88DC\u3092\u505C\u6B62\u3059\u308B\u3053\u3068\u3082\u3067\u304D\u307E\u305B\u3093\u3002macOS\u30FBLinux\u30FBWindows \u306B\u5BFE\u5FDC\u3057\u307E\u3059\u304C\u3001OS \u306E\u6A29\u9650\u306B\u3088\u308B\u5236\u9650\u304C\u3042\u308A\u3001\u30B3\u30DE\u30F3\u30C9\u30E9\u30A4\u30F3\u3092\u53D6\u5F97\u3067\u304D\u306A\u3044\u5834\u5408\u306F\u4ED6\u306E\u4E00\u6642\u7684\u306A\u30B3\u30DE\u30F3\u30C9\u3092\u9664\u5916\u3067\u304D\u307E\u305B\u3093\u3002macOS \u306E\u5019\u88DC\u30DD\u30FC\u30C8\u53D6\u5F97\u306B\u306F lsof \u304C\u5FC5\u8981\u3067\u3059\u3002\u975E CGO \u30D3\u30EB\u30C9\u3067\u306F\u7A7A\u767D\u3092\u542B\u3080\u5F15\u6570\u3068\u76F8\u5BFE\u8A2D\u5B9A\u30D1\u30B9\u306E\u89E3\u6790\u306B\u5236\u9650\u304C\u3042\u308A\u307E\u3059\u3002\u5BFE\u8C61\u306F CLI \u3067\u3001Desktop \u3068 Tray \u306F\u5BFE\u8C61\u5916\u3067\u3059\u3002","cli_start_timeout":"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u8D77\u52D5\u306E\u5F85\u6A5F\u304C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u3057\u307E\u3057\u305F","cli_control_initialized":"\u30D7\u30ED\u30BB\u30B9\u7BA1\u7406\u30C1\u30E3\u30CD\u30EB\u306F\u65E2\u306B\u521D\u671F\u5316\u3055\u308C\u3066\u3044\u307E\u3059","cli_control_invalid_address":"\u672C\u6A5F\u306E\u7BA1\u7406\u30A2\u30C9\u30EC\u30B9\u304C\u7121\u52B9\u3067\u3059","cli_invalid_port":"\u30DD\u30FC\u30C8\u304C\u7121\u52B9\u3067\u3059: %d","cli_stop_none":"\u505C\u6B62\u5BFE\u8C61\u306E Comigo \u30D7\u30ED\u30BB\u30B9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002","cli_stop_select":"\u505C\u6B62\u3059\u308B Comigo \u30D7\u30ED\u30BB\u30B9\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A","cli_stop_candidate":"PID %d\u3001\u30DD\u30FC\u30C8\uFF1A%s","cli_stop_all":"\u4E00\u89A7\u306E\u3059\u3079\u3066\u306E\u30D7\u30ED\u30BB\u30B9\u3092\u505C\u6B62","cli_stop_prompt":"\u756A\u53F7\u3092\u5165\u529B\uFF08Ctrl+C \u3067\u30AD\u30E3\u30F3\u30BB\u30EB\uFF09\uFF1A","cli_stop_invalid_selection":"\u7121\u52B9\u306A\u9078\u629E\u3067\u3059\u3002\u4E00\u89A7\u306E\u756A\u53F7\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002","cli_stop_cancelled":"\u505C\u6B62\u3092\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u307E\u3057\u305F\u3002\u30D7\u30ED\u30BB\u30B9\u306F\u505C\u6B62\u3057\u3066\u3044\u307E\u305B\u3093\u3002","cli_stopped":"Comigo \u3092\u505C\u6B62\u3057\u307E\u3057\u305F\uFF08PID %d\u3001\u30DD\u30FC\u30C8\uFF1A%s\uFF09\u3002","cli_stop_failed":"Comigo \u306E\u505C\u6B62\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF08PID %d\u3001\u30DD\u30FC\u30C8\uFF1A%s\uFF09\uFF1A%v","cli_stop_error":"Comigo \u3092\u505C\u6B62\u3067\u304D\u307E\u305B\u3093\uFF1A%v","cli_stop_unmanaged":"\u8A8D\u8A3C\u6E08\u307F\u7BA1\u7406\u30C1\u30E3\u30CD\u30EB\u306B\u63A5\u7D9A\u3067\u304D\u306A\u3044\u305F\u3081\u3001\u3053\u306E\u30D7\u30ED\u30BB\u30B9\u3092\u5B89\u5168\u306B\u505C\u6B62\u3067\u304D\u307E\u305B\u3093\u3002","epub_reader":"EPUB \u30EA\u30FC\u30C0\u30FC","epub_shelf":"\u672C\u68DA","epub_open":"\u5225\u306E EPUB \u3092\u958B\u304F","epub_download":"\u5143\u306E EPUB \u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9","epub_inherit":"\u30C6\u30FC\u30DE\u306B\u5408\u308F\u305B\u308B","epub_direction":"\u30DA\u30FC\u30B8\u9001\u308A","epub_auto":"\u672C\u306E\u8A2D\u5B9A\u306B\u5F93\u3046","epub_ltr":"\u5DE6\u304B\u3089\u53F3","epub_rtl":"\u53F3\u304B\u3089\u5DE6","epub_fullscreen":"\u5168\u753B\u9762\u8868\u793A\u3092\u5207\u308A\u66FF\u3048","epub_gestures":"\u5DE6\u53F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u30DA\u30FC\u30B8\u3092\u3081\u304F\u308A\u3001\u4E2D\u592E\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8AAD\u66F8\u8A2D\u5B9A\u3092\u958B\u304D\u307E\u3059\u3002","epub_local_hint":"EPUB \u3092\u9078\u629E\u307E\u305F\u306F\u30C9\u30ED\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6587\u7AE0\u3068\u633F\u7D75\u3092\u8868\u793A\u3057\u307E\u3059\u3002\u30D5\u30A1\u30A4\u30EB\u306F\u30D6\u30E9\u30A6\u30B6\u30FC\u5185\u3067\u8AAD\u307F\u8FBC\u307F\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3057\u307E\u305B\u3093\u3002","epub_comic_reader":"\u6F2B\u753B\u30EA\u30FC\u30C0\u30FC\u3078\uFF08ZIP\u30FB\u753B\u50CF\u30FBPDF\uFF09","epub_contents":"\u76EE\u6B21","epub_font_size":"\u6587\u5B57\u30B5\u30A4\u30BA","epub_theme":"\u914D\u8272","epub_light":"\u30E9\u30A4\u30C8","epub_sepia":"\u30BB\u30D4\u30A2","epub_dark":"\u30C0\u30FC\u30AF","epub_previous":"\u524D\u306E\u30DA\u30FC\u30B8","epub_next":"\u6B21\u306E\u30DA\u30FC\u30B8","epub_position":"{{chapter}} / {{chapters}} \u7AE0 \xb7 {{page}} / {{pages}} \u30DA\u30FC\u30B8","epub_chapter":"\u7B2C {{number}} \u7AE0","epub_loading":"EPUB \u3092\u958B\u3044\u3066\u3044\u307E\u3059\u2026","epub_open_error":"EPUB \u3092\u958B\u3051\u307E\u305B\u3093\u3002\u30D5\u30A1\u30A4\u30EB\u304C\u7834\u640D\u3057\u3066\u3044\u306A\u3044\u3053\u3068\u3001\u6697\u53F7\u5316\u3055\u308C\u3066\u3044\u306A\u3044\u3053\u3068\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","epub_chapter_error":"\u3053\u306E\u7AE0\u3092\u958B\u3051\u307E\u305B\u3093\u3002\u4ED6\u306E\u7AE0\u3092\u9078\u3076\u304B\u3001\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002","epub_select_epub":".epub \u30D5\u30A1\u30A4\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002","epub_storage_unavailable":"\u8AAD\u66F8\u4F4D\u7F6E\u3092\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u304C\u3001\u305D\u306E\u307E\u307E\u8AAD\u3080\u3053\u3068\u306F\u3067\u304D\u307E\u3059\u3002","enable_single_instance":"\u5358\u4E00\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u30E2\u30FC\u30C9\u3092\u6709\u52B9\u306B\u3057\u3001\u540C\u6642\u306B1\u3064\u306E\u30D7\u30ED\u30B0\u30E9\u30E0\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u306E\u307F\u304C\u5B9F\u884C\u3055\u308C\u308B\u3088\u3046\u306B\u3057\u307E\u3059","generate_meta_data":"\u30E1\u30BF\u30C7\u30FC\u30BF\u306E\u751F\u6210","generate_meta_data_description":"\u66F8\u7C4D\u306E\u30E1\u30BF\u30C7\u30FC\u30BF\u3092\u751F\u6210\u3057\u307E\u3059\u3002\u73FE\u5728\u306F\u6709\u52B9\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002","generate_metadata":"\u66F8\u7C4D\u306E\u30E1\u30BF\u30C7\u30FC\u30BF\u3092\u751F\u6210\u3059\u308B","log_another_instance_running":"\u5225\u306E\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u304C\u65E2\u306B\u5B9F\u884C\u4E2D\u3067\u3059\u3002\u5F15\u6570\u3092\u9001\u4FE1\u3057\u3066\u3044\u307E\u3059...","log_cache_hit_disk":"\u30C7\u30A3\u30B9\u30AF\u30AD\u30E3\u30C3\u30B7\u30E5\u306B\u30D2\u30C3\u30C8: %s","log_cache_mkdir_failed":"\u30AD\u30E3\u30C3\u30B7\u30E5\u30C7\u30A3\u30EC\u30AF\u30C8\u30EA\u306E\u4F5C\u6210\u306B\u5931\u6557: %v","log_cache_write_disk_failed":"\u30C7\u30A3\u30B9\u30AF\u30AD\u30E3\u30C3\u30B7\u30E5\u3078\u306E\u66F8\u304D\u8FBC\u307F\u306B\u5931\u6557: %v","log_cached_to_disk":"\u30C7\u30A3\u30B9\u30AF\u306B\u30AD\u30E3\u30C3\u30B7\u30E5\u3057\u307E\u3057\u305F: %s -> %s","log_error_closing_listener":"\u30EA\u30B9\u30CA\u30FC\u306E\u30AF\u30ED\u30FC\u30BA\u30A8\u30E9\u30FC: %v","log_failed_to_accept_connection":"\u63A5\u7D9A\u306E\u53D7\u3051\u5165\u308C\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_add_store_url":"\u8A2D\u5B9A\u304B\u3089\u66F8\u5EABURL\u306E\u8FFD\u52A0\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %s","log_failed_to_decode_message":"\u30E1\u30C3\u30BB\u30FC\u30B8\u306E\u30C7\u30B3\u30FC\u30C9\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_handle_new_args":"\u65B0\u3057\u3044\u5F15\u6570\u306E\u51E6\u7406\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","log_failed_to_read_response":"\u5FDC\u7B54\u306E\u8AAD\u307F\u53D6\u308A\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u304C\u3001\u30E1\u30C3\u30BB\u30FC\u30B8\u306F\u9001\u4FE1\u3055\u308C\u305F\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059: %v","log_received_and_processed_new_args":"\u65B0\u3057\u3044\u5F15\u6570\u3092\u53D7\u4FE1\u3057\u3001\u51E6\u7406\u3057\u307E\u3057\u305F: %v","log_scheduler_interval_zero_no_scheduled_scan":"\u30B9\u30AD\u30E3\u30F3\u9593\u9694\u304C0\u306E\u305F\u3081\u3001\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30B9\u30AD\u30E3\u30F3\u306F\u5B9F\u884C\u3057\u307E\u305B\u3093","log_single_instance_server_started":"\u5358\u4E00\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u30B5\u30FC\u30D0\u30FC\u304C\u8D77\u52D5\u3057\u307E\u3057\u305F: %s","log_successfully_sent_args":"\u65E2\u5B58\u306E\u30A4\u30F3\u30B9\u30BF\u30F3\u30B9\u306B\u5F15\u6570\u3092\u6B63\u5E38\u306B\u9001\u4FE1\u3057\u307E\u3057\u305F: %v","log_warning_failed_to_set_socket_permissions":"\u8B66\u544A: \u30BD\u30B1\u30C3\u30C8\u6A29\u9650\u306E\u8A2D\u5B9A\u306B\u5931\u6557\u3057\u307E\u3057\u305F: %v","random_theme":"\u30D5\u30ED\u30F3\u30C8\u30A8\u30F3\u30C9\u3067\u30E9\u30F3\u30C0\u30E0\u30C6\u30FC\u30DE\u3092\u5F37\u5236\u4F7F\u7528","print_all_ip":"\u3059\u3079\u3066\u306E\u30ED\u30FC\u30AB\u30EBIP\u3092\u8868\u793A","support_file_type":"\u30B5\u30DD\u30FC\u30C8\u3055\u308C\u3066\u3044\u308B\u5727\u7E2E\u30D1\u30C3\u30B1\u30FC\u30B8","support_file_type_description":"\u30D5\u30A1\u30A4\u30EB\u3092\u30B9\u30AD\u30E3\u30F3\u3059\u308B\u3068\u304D\u306B\u3001\u305D\u308C\u3092\u30B9\u30AD\u30C3\u30D7\u3059\u308B\u304B\u3001\u30D6\u30C3\u30AF\u51E6\u7406\u306E\u30D5\u30A1\u30A4\u30EB\u306E\u63A5\u5C3E\u8F9E\u3068\u3057\u3066\u30AB\u30A6\u30F3\u30C8\u3059\u308B\u304B\u3092\u6C7A\u5B9A\u3059\u308B\u305F\u3081\u306B\u4F7F\u7528\u3055\u308C\u307E\u3059\u3002","wails_delete_file_confirm_button_android":"\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664","wails_delete_file_confirm_message_android":"\u3053\u306E\u672C\u306E\u5143\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1FAndroid \u3067\u306F\u3053\u3053\u306B\u30B7\u30B9\u30C6\u30E0\u306E\u30B4\u30DF\u7BB1\u304C\u306A\u3044\u305F\u3081\u3001\u30D5\u30A1\u30A4\u30EB\u306F\u76F4\u63A5\u524A\u9664\u3055\u308C\u307E\u3059\u3002\\n\\n%s","wails_delete_file_success_android":"\u5143\u30D5\u30A1\u30A4\u30EB\u3092\u524A\u9664\u3057\u307E\u3057\u305F","wails_android_directory_picker_unsupported":"Android \u7248\u306F\u307E\u3060\u30D5\u30A9\u30EB\u30C0\u30FC\u9078\u629E\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093\u3002\u30EA\u30E2\u30FC\u30C8\u66F8\u5EAB URL \u3092\u5165\u529B\u3059\u308B\u304B\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u30DA\u30FC\u30B8\u304B\u3089\u30D5\u30A1\u30A4\u30EB\u3092\u53D6\u308A\u8FBC\u3093\u3067\u304F\u3060\u3055\u3044\u3002","tray_panel_nav_home":"\u6982\u8981","tray_panel_nav_status":"\u72B6\u614B","tray_panel_nav_service":"\u30B5\u30FC\u30D3\u30B9","tray_panel_nav_config":"\u8A2D\u5B9A","tray_panel_reading":"\u95B2\u89A7URL","tray_panel_qr":"QR\u30B3\u30FC\u30C9","tray_panel_open":"\u30D6\u30E9\u30A6\u30B6\u30FC\u3067\u958B\u304F","tray_panel_copy":"\u95B2\u89A7URL\u3092\u30B3\u30D4\u30FC","tray_panel_refresh":"\u66F4\u65B0","tray_panel_server_status":"\u30B5\u30FC\u30D0\u30FC\u72B6\u614B","tray_panel_running":"\u5B9F\u884C\u4E2D","tray_panel_version":"\u30D0\u30FC\u30B8\u30E7\u30F3","tray_panel_books":"\u66F8\u7C4D","tray_panel_online_users":"\u30AA\u30F3\u30E9\u30A4\u30F3","tray_panel_connections":"\u63A5\u7D9A\u6570","tray_panel_received":"\u53D7\u4FE1","tray_panel_sent":"\u9001\u4FE1","tray_panel_total":"\u4ECA\u56DE\u306E\u901A\u4FE1\u91CF","tray_panel_traffic_note":"\u4ECA\u56DE\u306E HTTP \u672C\u6587\u901A\u4FE1\u91CF\u3002\u30D7\u30ED\u30BB\u30B9\u518D\u8D77\u52D5\u3067\u30EA\u30BB\u30C3\u30C8\u3002\u901F\u5EA6\u306F\u76F4\u8FD15\u79D2\u306E\u5E73\u5747\u3067\u3059\u3002","tray_panel_external_access":"LAN \u5171\u6709","tray_panel_external_note":"\u6709\u52B9\u6642\u306F LAN \u5185\u304B\u3089\u63A5\u7D9A\u53EF\u80FD\u3002\u7121\u52B9\u6642\u306F\u3053\u306E\u7AEF\u672B\u306E\u307F\u3002","tray_panel_listen_address":"\u5F85\u53D7\u30A2\u30C9\u30EC\u30B9","tray_panel_config_file":"Comigo \u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB","tray_panel_config_memory":"\u30E1\u30E2\u30EA\u5185\u8A2D\u5B9A","tray_panel_config_missing":"\u30D5\u30A1\u30A4\u30EB\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u8AAD\u307F\u8FBC\u307F\u6E08\u307F\u8A2D\u5B9A\u306F\u30E1\u30E2\u30EA\u306B\u6B8B\u308A\u307E\u3059\u3002","tray_panel_manage_config":"\u8A2D\u5B9A\u3092\u7BA1\u7406","tray_panel_github":"GitHub \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8","tray_panel_website":"\u516C\u5F0F\u30B5\u30A4\u30C8\uFF08\u4E2D\u56FD\u672C\u571F\u306E\u30E6\u30FC\u30B6\u30FC\u306B\u63A8\u5968\uFF09","tray_panel_error":"\u64CD\u4F5C\u306B\u5931\u6557\u3057\u307E\u3057\u305F","tray_panel_done":"\u5B8C\u4E86","tray_panel_language":"\u8A00\u8A9E","tray_panel_libraries":"\u30E9\u30A4\u30D6\u30E9\u30EA","tray_panel_show_reader":"\u30EA\u30FC\u30C0\u30FC\u3092\u958B\u304F","tray_panel_rescan":"\u30E9\u30A4\u30D6\u30E9\u30EA\u3092\u518D\u30B9\u30AD\u30E3\u30F3","tray_panel_config_directory":"\u8A2D\u5B9A\u30D5\u30A9\u30EB\u30C0\u30FC\u3092\u958B\u304F","tray_panel_close":"\u30D1\u30CD\u30EB\u3092\u9589\u3058\u308B","tray_panel_auto":"\u30B7\u30B9\u30C6\u30E0\u8A00\u8A9E","tray_unavailable":"\u30B7\u30B9\u30C6\u30E0\u30C8\u30EC\u30A4\u306E\u30DB\u30B9\u30C8\u304C\u3042\u308A\u307E\u305B\u3093\u3002StatusNotifier/AppIndicator \u3092\u6709\u52B9\u306B\u3059\u308B\u304B\u3001CLI \u7248\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002","err_book_id_conflict":"\u66F8\u7C4D ID %s \u306F\u5225\u306E\u66F8\u7C4D\u306B\u4F7F\u7528\u3055\u308C\u3066\u3044\u308B\u305F\u3081\u3001\u4E0A\u66F8\u304D\u3067\u304D\u307E\u305B\u3093\u3002","err_book_id_exhausted":"\u4E00\u610F\u306E\u66F8\u7C4D ID \u3092\u5272\u308A\u5F53\u3066\u3089\u308C\u307E\u305B\u3093\u3002","cleanup_title":"\u7121\u52B9\u306A\u30C7\u30FC\u30BF\u3092\u524A\u9664","cleanup_busy":"\u78BA\u8A8D\u30FB\u524A\u9664\u4E2D\u2026","cleanup_description":"\u7121\u52B9\u306A\u7D22\u5F15\u3001\u8868\u7D19\u3001\u753B\u50CF\u30C7\u30FC\u30BF\u3001\u30EA\u30E2\u30FC\u30C8\u30D5\u30A1\u30A4\u30EB\u306E\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u78BA\u8A8D\u3057\u3066\u524A\u9664\u3057\u307E\u3059\u3002","cleanup_scope":"\u7121\u52B9\u306A\u7D22\u5F15\u3068\u95A2\u9023\u3059\u308B\u8AAD\u66F8\u8A18\u9332\u3001\u53C2\u7167\u306E\u306A\u3044\u30AD\u30E3\u30C3\u30B7\u30E5\u3001\u53E4\u3044\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3059\u3002\u539F\u672C\u3001\u5FA9\u5143\u53EF\u80FD\u306A\u65E7\u7D22\u5F15\u3001\u30AA\u30D5\u30E9\u30A4\u30F3\u66F8\u5EAB\u306E\u30C7\u30FC\u30BF\u306F\u4FDD\u6301\u3057\u307E\u3059\u3002\u30EA\u30E2\u30FC\u30C8\u306E\u524A\u9664\u6E08\u307F\u66F8\u7C4D\u306F\u5148\u306B\u518D\u30B9\u30AD\u30E3\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5BB9\u91CF\u306E\u898B\u7A4D\u3082\u308A\u306B\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u306E\u7E2E\u5C0F\u306F\u542B\u307F\u307E\u305B\u3093\u3002","cleanup_files":"\u30AD\u30E3\u30C3\u30B7\u30E5\u30FB\u7D22\u5F15\u30D5\u30A1\u30A4\u30EB","cleanup_bytes":"\u89E3\u653E\u4E88\u5B9A\u306E\u30D5\u30A1\u30A4\u30EB\u5BB9\u91CF","cleanup_books":"\u7121\u52B9\u306A\u66F8\u7C4D\u30FB\u30B0\u30EB\u30FC\u30D7\u8A18\u9332","cleanup_pages":"\u95A2\u9023\u30FB\u53C2\u7167\u306E\u306A\u3044\u30DA\u30FC\u30B8\u8A18\u9332","cleanup_bookmarks":"\u95A2\u9023\u30FB\u53C2\u7167\u306E\u306A\u3044\u3057\u304A\u308A\u8A18\u9332","cleanup_failures":"\u7121\u52B9\u306A\u30B9\u30AD\u30E3\u30F3\u5931\u6557\u8A18\u9332","cleanup_skipped":"\u5B89\u5168\u6027\u3092\u5224\u65AD\u3067\u304D\u306A\u3044\u78BA\u8A8D\u3092 {{count}} \u4EF6\u30B9\u30AD\u30C3\u30D7\u3057\u3001\u95A2\u9023\u30C7\u30FC\u30BF\u3092\u4FDD\u6301\u3057\u307E\u3057\u305F\uFF08\u30AA\u30D5\u30E9\u30A4\u30F3\u3001\u30EA\u30F3\u30AF\u3001\u30D1\u30B9\u306E\u91CD\u8907\u3001\u7D22\u5F15\u306E\u4E0D\u8DB3\uFF09\u3002","cleanup_samples":"\u524A\u9664\u5BFE\u8C61\u306E\u4F8B\uFF08\u6700\u5927 20 \u4EF6\uFF09","cleanup_empty":"\u524A\u9664\u3067\u304D\u308B\u7121\u52B9\u306A\u30C7\u30FC\u30BF\u306F\u3042\u308A\u307E\u305B\u3093\u3002","cleanup_confirm":"\u524A\u9664\u3092\u5B9F\u884C","cleanup_changed":"\u30C7\u30FC\u30BF\u304C\u5909\u66F4\u3055\u308C\u307E\u3057\u305F\u3002\u30C0\u30A4\u30A2\u30ED\u30B0\u3092\u9589\u3058\u3066\u3001\u518D\u5EA6\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","cleanup_failed":"\u78BA\u8A8D\u307E\u305F\u306F\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u4E00\u90E8\u306F\u524A\u9664\u6E08\u307F\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002\u518D\u5EA6\u78BA\u8A8D\u3057\u3066\u304B\u3089\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002","cleanup_done":"{{files}} \u30D5\u30A1\u30A4\u30EB\uFF08{{bytes}}\uFF09\u3001{{books}} \u4EF6\u306E\u66F8\u7C4D\u30FB\u30B0\u30EB\u30FC\u30D7\u8A18\u9332\u3001{{records}} \u4EF6\u306E\u30DA\u30FC\u30B8\u30FB\u3057\u304A\u308A\u30FB\u30B9\u30AD\u30E3\u30F3\u8A18\u9332\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002","log_cleanup_sqlite_reclaim_failed":"\u30C7\u30FC\u30BF\u306E\u524A\u9664\u306F\u5B8C\u4E86\u3057\u307E\u3057\u305F\u304C\u3001SQLite \u306E\u9818\u57DF\u56DE\u53CE\u306F\u5B8C\u4E86\u3057\u307E\u305B\u3093\u3067\u3057\u305F\uFF1A%v"}');


(0, $1a8cbe20bd4985ca$export$2e2bcd8739ae039).use((0, $65e377f790d01bf6$export$2e2bcd8739ae039)).init({
    debug: false,
    initImmediate: true,
    showSupportNotice: false,
    supportedLngs: [
        'en-US',
        'ja-JP',
        'zh-CN',
        'en',
        'zh',
        'ja'
    ],
    fallbackLng: [
        'en',
        'zh',
        'ja'
    ],
    resources: {
        'en-US': {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($0b2401de7c82ba25$exports)))
        },
        en: {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($0b2401de7c82ba25$exports)))
        },
        'zh-CN': {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($a1928cf90c769334$exports)))
        },
        zh: {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($a1928cf90c769334$exports)))
        },
        'ja-JP': {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($766bbbb9d0bcb774$exports)))
        },
        ja: {
            translation: (0, (/*@__PURE__*/$parcel$interopDefault($766bbbb9d0bcb774$exports)))
        }
    }
});
window.i18next = (0, $1a8cbe20bd4985ca$export$2e2bcd8739ae039 // 使i18next在全局作用域中可用
);


// packages/alpinejs/src/scheduler.js
var $c2d5e99352f8b30a$var$flushPending = false;
var $c2d5e99352f8b30a$var$flushing = false;
var $c2d5e99352f8b30a$var$queue = [];
var $c2d5e99352f8b30a$var$lastFlushedIndex = -1;
var $c2d5e99352f8b30a$var$queueNeedsSort = false;
var $c2d5e99352f8b30a$var$transactionActive = false;
function $c2d5e99352f8b30a$var$scheduler(callback) {
    $c2d5e99352f8b30a$var$queueJob(callback);
}
function $c2d5e99352f8b30a$var$startTransaction() {
    $c2d5e99352f8b30a$var$transactionActive = true;
}
function $c2d5e99352f8b30a$var$commitTransaction() {
    $c2d5e99352f8b30a$var$transactionActive = false;
    $c2d5e99352f8b30a$var$queueFlush();
}
function $c2d5e99352f8b30a$var$queueJob(job) {
    if (!$c2d5e99352f8b30a$var$queue.includes(job)) {
        $c2d5e99352f8b30a$var$queue.push(job);
        if (job._x_schedulerPriority !== void 0) $c2d5e99352f8b30a$var$queueNeedsSort = true;
    }
    $c2d5e99352f8b30a$var$queueFlush();
}
function $c2d5e99352f8b30a$var$dequeueJob(job) {
    let index = $c2d5e99352f8b30a$var$queue.indexOf(job);
    if (index !== -1 && index > $c2d5e99352f8b30a$var$lastFlushedIndex) $c2d5e99352f8b30a$var$queue.splice(index, 1);
}
function $c2d5e99352f8b30a$var$queueFlush() {
    if (!$c2d5e99352f8b30a$var$flushing && !$c2d5e99352f8b30a$var$flushPending) {
        if ($c2d5e99352f8b30a$var$transactionActive) return;
        $c2d5e99352f8b30a$var$flushPending = true;
        queueMicrotask($c2d5e99352f8b30a$var$flushJobs);
    }
}
function $c2d5e99352f8b30a$var$flushJobs() {
    $c2d5e99352f8b30a$var$flushPending = false;
    $c2d5e99352f8b30a$var$flushing = true;
    for(let i = 0; i < $c2d5e99352f8b30a$var$queue.length; i++){
        if ($c2d5e99352f8b30a$var$queueNeedsSort) $c2d5e99352f8b30a$var$sortPendingJobs(i);
        $c2d5e99352f8b30a$var$queue[i]();
        $c2d5e99352f8b30a$var$lastFlushedIndex = i;
    }
    $c2d5e99352f8b30a$var$queue.length = 0;
    $c2d5e99352f8b30a$var$lastFlushedIndex = -1;
    $c2d5e99352f8b30a$var$queueNeedsSort = false;
    $c2d5e99352f8b30a$var$flushing = false;
}
function $c2d5e99352f8b30a$var$sortPendingJobs(start2) {
    let depths = /* @__PURE__ */ new Map();
    let sorted = $c2d5e99352f8b30a$var$queue.slice(start2).sort((a, b)=>$c2d5e99352f8b30a$var$compareJobs(a, b, depths));
    for(let i = 0; i < sorted.length; i++)$c2d5e99352f8b30a$var$queue[start2 + i] = sorted[i];
    $c2d5e99352f8b30a$var$queueNeedsSort = false;
}
function $c2d5e99352f8b30a$var$compareJobs(a, b, depths) {
    if (!$c2d5e99352f8b30a$var$isStructural(a)) return $c2d5e99352f8b30a$var$isStructural(b) ? 1 : 0;
    if (!$c2d5e99352f8b30a$var$isStructural(b)) return -1;
    let depthDifference = $c2d5e99352f8b30a$var$getElementDepth(a._x_schedulerPriority.el, depths) - $c2d5e99352f8b30a$var$getElementDepth(b._x_schedulerPriority.el, depths);
    return depthDifference || a._x_schedulerPriority.order - b._x_schedulerPriority.order;
}
function $c2d5e99352f8b30a$var$isStructural(job) {
    return job._x_schedulerPriority !== void 0;
}
function $c2d5e99352f8b30a$var$getElementDepth(el, depths) {
    if (depths.has(el)) return depths.get(el);
    let depth = 0;
    let owner = el;
    while(el){
        depth++;
        if (el._x_teleportBack) el = el._x_teleportBack;
        else if (typeof ShadowRoot === "function" && el.parentNode instanceof ShadowRoot) el = el.parentNode.host;
        else el = el.parentElement;
    }
    depths.set(owner, depth);
    return depth;
}
// packages/alpinejs/src/reactivity.js
var $c2d5e99352f8b30a$var$reactive;
var $c2d5e99352f8b30a$var$effect;
var $c2d5e99352f8b30a$var$release;
var $c2d5e99352f8b30a$var$raw;
var $c2d5e99352f8b30a$var$nextStructuralEffectOrder = 0;
var $c2d5e99352f8b30a$var$shouldSchedule = true;
function $c2d5e99352f8b30a$var$disableEffectScheduling(callback) {
    $c2d5e99352f8b30a$var$shouldSchedule = false;
    callback();
    $c2d5e99352f8b30a$var$shouldSchedule = true;
}
function $c2d5e99352f8b30a$var$setReactivityEngine(engine) {
    $c2d5e99352f8b30a$var$reactive = engine.reactive;
    $c2d5e99352f8b30a$var$release = engine.release;
    $c2d5e99352f8b30a$var$effect = (callback)=>engine.effect(callback, {
            scheduler: (task)=>{
                if ($c2d5e99352f8b30a$var$shouldSchedule) $c2d5e99352f8b30a$var$scheduler(task);
                else task();
            }
        });
    $c2d5e99352f8b30a$var$raw = engine.raw;
}
function $c2d5e99352f8b30a$var$overrideEffect(override) {
    $c2d5e99352f8b30a$var$effect = override;
}
function $c2d5e99352f8b30a$var$elementBoundEffect(el) {
    let cleanup = ()=>{};
    let wrappedEffect = (callback, options)=>{
        let priority = options?.priority === "structural" ? $c2d5e99352f8b30a$var$nextStructuralEffectOrder++ : void 0;
        let effectReference = $c2d5e99352f8b30a$var$effect(callback);
        if (priority !== void 0 && effectReference !== void 0) effectReference._x_schedulerPriority = {
            el: el,
            order: priority
        };
        if (!el._x_effects) {
            el._x_effects = /* @__PURE__ */ new Set();
            el._x_runEffects = ()=>{
                el._x_effects.forEach((i)=>i());
            };
        }
        el._x_effects.add(effectReference);
        cleanup = ()=>{
            if (effectReference === void 0) return;
            el._x_effects.delete(effectReference);
            $c2d5e99352f8b30a$var$release(effectReference);
        };
        return effectReference;
    };
    return [
        wrappedEffect,
        ()=>{
            cleanup();
        }
    ];
}
function $c2d5e99352f8b30a$var$watch(getter, callback) {
    let firstTime = true;
    let oldValue;
    let oldValueJSON;
    let effectReference = $c2d5e99352f8b30a$var$effect(()=>{
        let value = getter();
        let newJSON = JSON.stringify(value);
        if (!firstTime) {
            if (typeof value === "object" || value !== oldValue) {
                let previousValue = typeof oldValue === "object" ? JSON.parse(oldValueJSON) : oldValue;
                queueMicrotask(()=>{
                    callback(value, previousValue);
                });
            }
        }
        oldValue = value;
        oldValueJSON = newJSON;
        firstTime = false;
    });
    return ()=>{
        $c2d5e99352f8b30a$var$dequeueJob(effectReference);
        $c2d5e99352f8b30a$var$release(effectReference);
    };
}
async function $c2d5e99352f8b30a$var$transaction(callback) {
    $c2d5e99352f8b30a$var$startTransaction();
    try {
        await callback();
        await Promise.resolve();
    } finally{
        $c2d5e99352f8b30a$var$commitTransaction();
    }
}
// packages/alpinejs/src/mutation.js
var $c2d5e99352f8b30a$var$onAttributeAddeds = [];
var $c2d5e99352f8b30a$var$onElRemoveds = [];
var $c2d5e99352f8b30a$var$onElAddeds = [];
function $c2d5e99352f8b30a$var$onElAdded(callback) {
    $c2d5e99352f8b30a$var$onElAddeds.push(callback);
}
function $c2d5e99352f8b30a$var$onElRemoved(el, callback) {
    if (typeof callback === "function") {
        if (!el._x_cleanups) el._x_cleanups = [];
        el._x_cleanups.push(callback);
    } else {
        callback = el;
        $c2d5e99352f8b30a$var$onElRemoveds.push(callback);
    }
}
function $c2d5e99352f8b30a$var$onAttributesAdded(callback) {
    $c2d5e99352f8b30a$var$onAttributeAddeds.push(callback);
}
function $c2d5e99352f8b30a$var$onAttributeRemoved(el, name, callback) {
    if (!el._x_attributeCleanups) el._x_attributeCleanups = {};
    if (!el._x_attributeCleanups[name]) el._x_attributeCleanups[name] = [];
    el._x_attributeCleanups[name].push(callback);
}
function $c2d5e99352f8b30a$var$cleanupAttributes(el, names) {
    if (!el._x_attributeCleanups) return;
    Object.entries(el._x_attributeCleanups).forEach(([name, value])=>{
        if (names === void 0 || names.includes(name)) {
            value.forEach((i)=>i());
            delete el._x_attributeCleanups[name];
        }
    });
}
function $c2d5e99352f8b30a$var$cleanupElement(el) {
    el._x_effects?.forEach($c2d5e99352f8b30a$var$dequeueJob);
    while(el._x_cleanups?.length)el._x_cleanups.pop()();
}
var $c2d5e99352f8b30a$var$observer = new MutationObserver($c2d5e99352f8b30a$var$onMutate);
var $c2d5e99352f8b30a$var$currentlyObserving = false;
function $c2d5e99352f8b30a$var$startObservingMutations() {
    $c2d5e99352f8b30a$var$observer.observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeOldValue: true
    });
    $c2d5e99352f8b30a$var$currentlyObserving = true;
}
function $c2d5e99352f8b30a$var$stopObservingMutations() {
    $c2d5e99352f8b30a$var$flushObserver();
    $c2d5e99352f8b30a$var$observer.disconnect();
    $c2d5e99352f8b30a$var$currentlyObserving = false;
}
var $c2d5e99352f8b30a$var$queuedMutations = [];
function $c2d5e99352f8b30a$var$flushObserver() {
    let records = $c2d5e99352f8b30a$var$observer.takeRecords();
    $c2d5e99352f8b30a$var$queuedMutations.push(()=>records.length > 0 && $c2d5e99352f8b30a$var$onMutate(records));
    let queueLengthWhenTriggered = $c2d5e99352f8b30a$var$queuedMutations.length;
    queueMicrotask(()=>{
        if ($c2d5e99352f8b30a$var$queuedMutations.length === queueLengthWhenTriggered) while($c2d5e99352f8b30a$var$queuedMutations.length > 0)$c2d5e99352f8b30a$var$queuedMutations.shift()();
    });
}
function $c2d5e99352f8b30a$var$flushPendingMutations() {
    while($c2d5e99352f8b30a$var$queuedMutations.length > 0)$c2d5e99352f8b30a$var$queuedMutations.shift()();
    let records = $c2d5e99352f8b30a$var$observer.takeRecords();
    if (records.length > 0) $c2d5e99352f8b30a$var$onMutate(records);
}
function $c2d5e99352f8b30a$var$mutateDom(callback) {
    if (!$c2d5e99352f8b30a$var$currentlyObserving) return callback();
    $c2d5e99352f8b30a$var$stopObservingMutations();
    try {
        return callback();
    } finally{
        $c2d5e99352f8b30a$var$startObservingMutations();
    }
}
var $c2d5e99352f8b30a$var$isCollecting = false;
var $c2d5e99352f8b30a$var$deferredMutations = [];
function $c2d5e99352f8b30a$var$deferMutations() {
    $c2d5e99352f8b30a$var$isCollecting = true;
}
function $c2d5e99352f8b30a$var$flushAndStopDeferringMutations() {
    $c2d5e99352f8b30a$var$isCollecting = false;
    $c2d5e99352f8b30a$var$onMutate($c2d5e99352f8b30a$var$deferredMutations);
    $c2d5e99352f8b30a$var$deferredMutations = [];
}
function $c2d5e99352f8b30a$var$onMutate(mutations) {
    if ($c2d5e99352f8b30a$var$isCollecting) {
        $c2d5e99352f8b30a$var$deferredMutations = $c2d5e99352f8b30a$var$deferredMutations.concat(mutations);
        return;
    }
    let addedNodes = [];
    let removedNodes = /* @__PURE__ */ new Set();
    let addedAttributes = /* @__PURE__ */ new Map();
    let removedAttributes = /* @__PURE__ */ new Map();
    for(let i = 0; i < mutations.length; i++){
        if (mutations[i].target._x_ignoreMutationObserver) continue;
        if (mutations[i].type === "childList") {
            mutations[i].removedNodes.forEach((node)=>{
                if (node.nodeType !== 1) return;
                if (!node._x_marker) return;
                removedNodes.add(node);
            });
            mutations[i].addedNodes.forEach((node)=>{
                if (node.nodeType !== 1) return;
                if (removedNodes.has(node)) {
                    removedNodes.delete(node);
                    return;
                }
                if (node._x_marker) return;
                addedNodes.push(node);
            });
        }
        if (mutations[i].type === "attributes") {
            let el = mutations[i].target;
            let name = mutations[i].attributeName;
            let oldValue = mutations[i].oldValue;
            let add = ()=>{
                if (!addedAttributes.has(el)) addedAttributes.set(el, []);
                addedAttributes.get(el).push({
                    name: name,
                    value: el.getAttribute(name)
                });
            };
            let remove2 = ()=>{
                if (!removedAttributes.has(el)) removedAttributes.set(el, []);
                removedAttributes.get(el).push(name);
            };
            if (el.hasAttribute(name) && oldValue === null) add();
            else if (el.hasAttribute(name)) {
                remove2();
                add();
            } else remove2();
        }
    }
    removedAttributes.forEach((attrs, el)=>{
        $c2d5e99352f8b30a$var$cleanupAttributes(el, attrs);
    });
    addedAttributes.forEach((attrs, el)=>{
        $c2d5e99352f8b30a$var$onAttributeAddeds.forEach((i)=>i(el, attrs));
    });
    for (let node of removedNodes){
        if (addedNodes.some((i)=>i.contains(node))) continue;
        $c2d5e99352f8b30a$var$onElRemoveds.forEach((i)=>i(node));
    }
    for (let node of addedNodes){
        if (!node.isConnected) continue;
        $c2d5e99352f8b30a$var$onElAddeds.forEach((i)=>i(node));
    }
    addedNodes = null;
    removedNodes = null;
    addedAttributes = null;
    removedAttributes = null;
}
// packages/alpinejs/src/scope.js
function $c2d5e99352f8b30a$var$scope(node) {
    return $c2d5e99352f8b30a$var$mergeProxies($c2d5e99352f8b30a$var$closestDataStack(node));
}
function $c2d5e99352f8b30a$var$addScopeToNode(node, data2, referenceNode) {
    node._x_dataStack = [
        data2,
        ...$c2d5e99352f8b30a$var$closestDataStack(referenceNode || node)
    ];
    return ()=>{
        node._x_dataStack = node._x_dataStack.filter((i)=>i !== data2);
    };
}
function $c2d5e99352f8b30a$var$closestDataStack(node) {
    if (node._x_dataStack) return node._x_dataStack;
    if (typeof ShadowRoot === "function" && node instanceof ShadowRoot) return $c2d5e99352f8b30a$var$closestDataStack(node.host);
    if (!node.parentNode) return [];
    return $c2d5e99352f8b30a$var$closestDataStack(node.parentNode);
}
function $c2d5e99352f8b30a$var$mergeProxies(objects) {
    return new Proxy({
        objects: objects
    }, $c2d5e99352f8b30a$var$mergeProxyTrap);
}
function $c2d5e99352f8b30a$var$keyInPrototypeChain(obj, key) {
    if (obj === null || obj === Object.prototype) return null;
    if (Object.prototype.hasOwnProperty.call(obj, key)) return obj;
    return $c2d5e99352f8b30a$var$keyInPrototypeChain(Object.getPrototypeOf(obj), key);
}
var $c2d5e99352f8b30a$var$mergeProxyTrap = {
    ownKeys ({ objects: objects }) {
        return Array.from(new Set(objects.flatMap((i)=>Object.keys(i))));
    },
    has ({ objects: objects }, name) {
        if (name == Symbol.unscopables) return false;
        return objects.some((obj)=>Object.prototype.hasOwnProperty.call(obj, name) || Reflect.has(obj, name));
    },
    get ({ objects: objects }, name, thisProxy) {
        if (name == "toJSON") return $c2d5e99352f8b30a$var$collapseProxies;
        return Reflect.get(objects.find((obj)=>Reflect.has(obj, name)) || {}, name, thisProxy);
    },
    set ({ objects: objects }, name, value, thisProxy) {
        let target;
        for (const obj of objects){
            target = $c2d5e99352f8b30a$var$keyInPrototypeChain(obj, name);
            if (target) break;
        }
        if (!target) target = objects[objects.length - 1];
        const descriptor = Object.getOwnPropertyDescriptor(target, name);
        if (descriptor?.set && descriptor?.get) return descriptor.set.call(thisProxy, value) || true;
        return Reflect.set(target, name, value);
    }
};
function $c2d5e99352f8b30a$var$collapseProxies() {
    let keys = Reflect.ownKeys(this);
    return keys.reduce((acc, key)=>{
        acc[key] = Reflect.get(this, key);
        return acc;
    }, {});
}
// packages/alpinejs/src/interceptor.js
function $c2d5e99352f8b30a$var$initInterceptors(data2, cleanup = ()=>{}) {
    let isObject3 = (val)=>typeof val === "object" && !Array.isArray(val) && val !== null;
    let recurse = (obj, basePath = "")=>{
        Object.entries(Object.getOwnPropertyDescriptors(obj)).forEach(([key, { value: value, enumerable: enumerable }])=>{
            if (enumerable === false || value === void 0) return;
            if (typeof value === "object" && value !== null && value.__v_skip) return;
            let path = basePath === "" ? key : `${basePath}.${key}`;
            if (typeof value === "object" && value !== null && value._x_interceptor) obj[key] = value.initialize(data2, path, key, cleanup);
            else if (isObject3(value) && value !== obj && !(value instanceof Element)) recurse(value, path);
        });
    };
    return recurse(data2);
}
function $c2d5e99352f8b30a$var$interceptor(callback, mutateObj = ()=>{}) {
    let obj = {
        initialValue: void 0,
        _x_interceptor: true,
        initialize (data2, path, key, cleanup) {
            return callback(this.initialValue, ()=>$c2d5e99352f8b30a$var$get(data2, path), (value)=>$c2d5e99352f8b30a$var$set(data2, path, value), path, key, cleanup);
        }
    };
    mutateObj(obj);
    return (initialValue)=>{
        if (typeof initialValue === "object" && initialValue !== null && initialValue._x_interceptor) {
            let initialize = obj.initialize.bind(obj);
            obj.initialize = (data2, path, key, cleanup)=>{
                let innerValue = initialValue.initialize(data2, path, key, cleanup);
                obj.initialValue = innerValue;
                return initialize(data2, path, key, cleanup);
            };
        } else obj.initialValue = initialValue;
        return obj;
    };
}
function $c2d5e99352f8b30a$var$get(obj, path) {
    return path.split(".").reduce((carry, segment)=>carry[segment], obj);
}
function $c2d5e99352f8b30a$var$set(obj, path, value) {
    if (typeof path === "string") path = path.split(".");
    if (path.length === 1) obj[path[0]] = value;
    else if (path.length === 0) throw error;
    else {
        if (obj[path[0]]) return $c2d5e99352f8b30a$var$set(obj[path[0]], path.slice(1), value);
        else {
            obj[path[0]] = {};
            return $c2d5e99352f8b30a$var$set(obj[path[0]], path.slice(1), value);
        }
    }
}
// packages/alpinejs/src/magics.js
var $c2d5e99352f8b30a$var$magics = {};
function $c2d5e99352f8b30a$var$magic(name, callback) {
    $c2d5e99352f8b30a$var$magics[name] = callback;
}
function $c2d5e99352f8b30a$var$injectMagics(obj, el) {
    let memoizedUtilities = $c2d5e99352f8b30a$var$getUtilities(el);
    Object.entries($c2d5e99352f8b30a$var$magics).forEach(([name, callback])=>{
        Object.defineProperty(obj, `$${name}`, {
            get () {
                return callback(el, memoizedUtilities);
            },
            enumerable: false
        });
    });
    return obj;
}
function $c2d5e99352f8b30a$var$getUtilities(el) {
    let [utilities, cleanup] = $c2d5e99352f8b30a$var$getElementBoundUtilities(el);
    let utils = {
        interceptor: $c2d5e99352f8b30a$var$interceptor,
        ...utilities
    };
    $c2d5e99352f8b30a$var$onElRemoved(el, cleanup);
    return utils;
}
// packages/alpinejs/src/utils/error.js
function $c2d5e99352f8b30a$var$tryCatch(el, expression, callback, ...args) {
    try {
        return callback(...args);
    } catch (e) {
        $c2d5e99352f8b30a$var$handleError(e, el, expression);
    }
}
function $c2d5e99352f8b30a$var$handleError(...args) {
    return $c2d5e99352f8b30a$var$errorHandler(...args);
}
var $c2d5e99352f8b30a$var$errorHandler = $c2d5e99352f8b30a$var$normalErrorHandler;
function $c2d5e99352f8b30a$var$setErrorHandler(handler4) {
    $c2d5e99352f8b30a$var$errorHandler = handler4;
}
function $c2d5e99352f8b30a$var$normalErrorHandler(error2, el, expression) {
    error2 = Object.assign(error2 ?? {
        message: "No error message given."
    }, {
        el: el,
        expression: expression
    });
    console.warn(`Alpine Expression Error: ${error2.message}

${expression ? 'Expression: "' + expression + '"\n\n' : ""}`, el);
    setTimeout(()=>{
        throw error2;
    }, 0);
}
// packages/alpinejs/src/evaluator.js
var $c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions = true;
function $c2d5e99352f8b30a$var$dontAutoEvaluateFunctions(callback) {
    let cache = $c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions;
    $c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions = false;
    let result = callback();
    $c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions = cache;
    return result;
}
function $c2d5e99352f8b30a$var$evaluate(el, expression, extras = {}) {
    let result;
    $c2d5e99352f8b30a$var$evaluateLater(el, expression)((value)=>result = value, extras);
    return result;
}
function $c2d5e99352f8b30a$var$evaluateLater(...args) {
    return $c2d5e99352f8b30a$var$theEvaluatorFunction(...args);
}
var $c2d5e99352f8b30a$var$theEvaluatorFunction = ()=>{};
function $c2d5e99352f8b30a$var$setEvaluator(newEvaluator) {
    $c2d5e99352f8b30a$var$theEvaluatorFunction = newEvaluator;
}
var $c2d5e99352f8b30a$var$theRawEvaluatorFunction;
function $c2d5e99352f8b30a$var$setRawEvaluator(newEvaluator) {
    $c2d5e99352f8b30a$var$theRawEvaluatorFunction = newEvaluator;
}
function $c2d5e99352f8b30a$var$normalEvaluator(el, expression) {
    let overriddenMagics = {};
    $c2d5e99352f8b30a$var$injectMagics(overriddenMagics, el);
    let dataStack = [
        overriddenMagics,
        ...$c2d5e99352f8b30a$var$closestDataStack(el)
    ];
    let evaluator = typeof expression === "function" ? $c2d5e99352f8b30a$var$generateEvaluatorFromFunction(dataStack, expression) : $c2d5e99352f8b30a$var$generateEvaluatorFromString(dataStack, expression, el);
    return $c2d5e99352f8b30a$var$tryCatch.bind(null, el, expression, evaluator);
}
function $c2d5e99352f8b30a$var$generateEvaluatorFromFunction(dataStack, func) {
    return (receiver = ()=>{}, { scope: scope2 = {}, params: params = [], context: context } = {})=>{
        if (!$c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions) {
            $c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, func, $c2d5e99352f8b30a$var$mergeProxies([
                scope2,
                ...dataStack
            ]), params);
            return;
        }
        let result = func.apply($c2d5e99352f8b30a$var$mergeProxies([
            scope2,
            ...dataStack
        ]), params);
        $c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, result);
    };
}
var $c2d5e99352f8b30a$var$evaluatorMemo = {};
function $c2d5e99352f8b30a$var$generateFunctionFromString(expression, el) {
    if ($c2d5e99352f8b30a$var$evaluatorMemo[expression]) return $c2d5e99352f8b30a$var$evaluatorMemo[expression];
    let AsyncFunction = Object.getPrototypeOf(async function() {}).constructor;
    let rightSideSafeExpression = /^[\n\s]*if.*\(.*\)/.test(expression.trim()) || /^(let|const)\s/.test(expression.trim()) ? `(async()=>{ ${expression} })()` : expression;
    const safeAsyncFunction = ()=>{
        try {
            let func2 = new AsyncFunction([
                "__self",
                "scope"
            ], `with (scope) { __self.result = ${rightSideSafeExpression} }; __self.finished = true; return __self.result;`);
            Object.defineProperty(func2, "name", {
                value: `[Alpine] ${expression}`
            });
            return func2;
        } catch (error2) {
            $c2d5e99352f8b30a$var$handleError(error2, el, expression);
            return Promise.resolve();
        }
    };
    let func = safeAsyncFunction();
    $c2d5e99352f8b30a$var$evaluatorMemo[expression] = func;
    return func;
}
function $c2d5e99352f8b30a$var$generateEvaluatorFromString(dataStack, expression, el) {
    let func = $c2d5e99352f8b30a$var$generateFunctionFromString(expression, el);
    return (receiver = ()=>{}, { scope: scope2 = {}, params: params = [], context: context } = {})=>{
        func.result = void 0;
        func.finished = false;
        let completeScope = $c2d5e99352f8b30a$var$mergeProxies([
            scope2,
            ...dataStack
        ]);
        if (typeof func === "function") {
            let promise = func.call(context, func, completeScope).catch((error2)=>$c2d5e99352f8b30a$var$handleError(error2, el, expression));
            if (func.finished) {
                $c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, func.result, completeScope, params, el);
                func.result = void 0;
            } else promise.then((result)=>{
                $c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, result, completeScope, params, el);
            }).catch((error2)=>$c2d5e99352f8b30a$var$handleError(error2, el, expression)).finally(()=>func.result = void 0);
        }
    };
}
function $c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, value, scope2, params, el) {
    if ($c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions && typeof value === "function") {
        let result = value.apply(scope2, params);
        if (result instanceof Promise) result.then((i)=>$c2d5e99352f8b30a$var$runIfTypeOfFunction(receiver, i, scope2, params)).catch((error2)=>$c2d5e99352f8b30a$var$handleError(error2, el, value));
        else receiver(result);
    } else if (typeof value === "object" && value instanceof Promise) value.then((i)=>receiver(i));
    else receiver(value);
}
function $c2d5e99352f8b30a$var$evaluateRaw(...args) {
    return $c2d5e99352f8b30a$var$theRawEvaluatorFunction(...args);
}
function $c2d5e99352f8b30a$var$normalRawEvaluator(el, expression, extras = {}) {
    let overriddenMagics = {};
    $c2d5e99352f8b30a$var$injectMagics(overriddenMagics, el);
    let dataStack = [
        overriddenMagics,
        ...$c2d5e99352f8b30a$var$closestDataStack(el)
    ];
    let scope2 = $c2d5e99352f8b30a$var$mergeProxies([
        extras.scope ?? {},
        ...dataStack
    ]);
    let params = extras.params ?? [];
    if (expression.includes("await")) {
        let AsyncFunction = Object.getPrototypeOf(async function() {}).constructor;
        let rightSideSafeExpression = /^[\n\s]*if.*\(.*\)/.test(expression.trim()) || /^(let|const)\s/.test(expression.trim()) ? `(async()=>{ ${expression} })()` : expression;
        let func = new AsyncFunction([
            "scope"
        ], `with (scope) { let __result = ${rightSideSafeExpression}; return __result }`);
        let result = func.call(extras.context, scope2);
        return result;
    } else {
        let rightSideSafeExpression = /^[\n\s]*if.*\(.*\)/.test(expression.trim()) || /^(let|const)\s/.test(expression.trim()) ? `(()=>{ ${expression} })()` : expression;
        let func = new Function([
            "scope"
        ], `with (scope) { let __result = ${rightSideSafeExpression}; return __result }`);
        let result = func.call(extras.context, scope2);
        if (typeof result === "function" && $c2d5e99352f8b30a$var$shouldAutoEvaluateFunctions) return result.apply(scope2, params);
        return result;
    }
}
// packages/alpinejs/src/directives.js
var $c2d5e99352f8b30a$var$prefixAsString = "x-";
function $c2d5e99352f8b30a$var$prefix(subject = "") {
    return $c2d5e99352f8b30a$var$prefixAsString + subject;
}
function $c2d5e99352f8b30a$var$setPrefix(newPrefix) {
    $c2d5e99352f8b30a$var$prefixAsString = newPrefix;
}
var $c2d5e99352f8b30a$var$directiveHandlers = {};
function $c2d5e99352f8b30a$var$directive(name, callback) {
    $c2d5e99352f8b30a$var$directiveHandlers[name] = callback;
    return {
        before (directive2) {
            if (!$c2d5e99352f8b30a$var$directiveHandlers[directive2]) {
                console.warn(String.raw`Cannot find directive \`${directive2}\`. \`${name}\` will use the default order of execution`);
                return;
            }
            const pos = $c2d5e99352f8b30a$var$directiveOrder.indexOf(directive2);
            $c2d5e99352f8b30a$var$directiveOrder.splice(pos >= 0 ? pos : $c2d5e99352f8b30a$var$directiveOrder.indexOf("DEFAULT"), 0, name);
        }
    };
}
function $c2d5e99352f8b30a$var$directiveExists(name) {
    return Object.keys($c2d5e99352f8b30a$var$directiveHandlers).includes(name);
}
function $c2d5e99352f8b30a$var$directives(el, attributes, originalAttributeOverride) {
    attributes = Array.from(attributes);
    if (el._x_virtualDirectives) {
        let vAttributes = Object.entries(el._x_virtualDirectives).map(([name, value])=>({
                name: name,
                value: value
            }));
        let staticAttributes = $c2d5e99352f8b30a$var$attributesOnly(vAttributes);
        vAttributes = vAttributes.map((attribute)=>{
            if (staticAttributes.find((attr)=>attr.name === attribute.name)) return {
                name: `x-bind:${attribute.name}`,
                value: JSON.stringify(String(attribute.value))
            };
            return attribute;
        });
        attributes = attributes.concat(vAttributes);
    }
    let transformedAttributeMap = {};
    let directives2 = attributes.map($c2d5e99352f8b30a$var$toTransformedAttributes((newName, oldName)=>transformedAttributeMap[newName] = oldName)).filter($c2d5e99352f8b30a$var$outNonAlpineAttributes).map($c2d5e99352f8b30a$var$toParsedDirectives(transformedAttributeMap, originalAttributeOverride)).sort($c2d5e99352f8b30a$var$byPriority);
    return directives2.map((directive2)=>{
        return $c2d5e99352f8b30a$var$getDirectiveHandler(el, directive2);
    });
}
function $c2d5e99352f8b30a$var$attributesOnly(attributes) {
    return Array.from(attributes).map($c2d5e99352f8b30a$var$toTransformedAttributes()).filter((attr)=>!$c2d5e99352f8b30a$var$outNonAlpineAttributes(attr));
}
var $c2d5e99352f8b30a$var$isDeferringHandlers = false;
var $c2d5e99352f8b30a$var$directiveHandlerStacks = /* @__PURE__ */ new Map();
var $c2d5e99352f8b30a$var$currentHandlerStackKey = Symbol();
function $c2d5e99352f8b30a$var$deferHandlingDirectives(callback) {
    $c2d5e99352f8b30a$var$isDeferringHandlers = true;
    let key = Symbol();
    $c2d5e99352f8b30a$var$currentHandlerStackKey = key;
    $c2d5e99352f8b30a$var$directiveHandlerStacks.set(key, []);
    let flushHandlers = ()=>{
        while($c2d5e99352f8b30a$var$directiveHandlerStacks.get(key).length)$c2d5e99352f8b30a$var$directiveHandlerStacks.get(key).shift()();
        $c2d5e99352f8b30a$var$directiveHandlerStacks.delete(key);
    };
    let stopDeferring = ()=>{
        $c2d5e99352f8b30a$var$isDeferringHandlers = false;
        flushHandlers();
    };
    callback(flushHandlers);
    stopDeferring();
}
function $c2d5e99352f8b30a$var$getElementBoundUtilities(el) {
    let cleanups = [];
    let cleanup = (callback)=>cleanups.push(callback);
    let [effect3, cleanupEffect2] = $c2d5e99352f8b30a$var$elementBoundEffect(el);
    cleanups.push(cleanupEffect2);
    let utilities = {
        Alpine: $c2d5e99352f8b30a$var$alpine_default,
        effect: effect3,
        cleanup: cleanup,
        evaluateLater: $c2d5e99352f8b30a$var$evaluateLater.bind($c2d5e99352f8b30a$var$evaluateLater, el),
        evaluate: $c2d5e99352f8b30a$var$evaluate.bind($c2d5e99352f8b30a$var$evaluate, el)
    };
    let doCleanup = ()=>cleanups.forEach((i)=>i());
    return [
        utilities,
        doCleanup
    ];
}
function $c2d5e99352f8b30a$var$getDirectiveHandler(el, directive2) {
    let noop = ()=>{};
    let handler4 = $c2d5e99352f8b30a$var$directiveHandlers[directive2.type] || noop;
    let [utilities, cleanup] = $c2d5e99352f8b30a$var$getElementBoundUtilities(el);
    $c2d5e99352f8b30a$var$onAttributeRemoved(el, directive2.original, cleanup);
    let fullHandler = ()=>{
        if (el._x_ignore || el._x_ignoreSelf) return;
        handler4.inline && handler4.inline(el, directive2, utilities);
        handler4 = handler4.bind(handler4, el, directive2, utilities);
        $c2d5e99352f8b30a$var$isDeferringHandlers ? $c2d5e99352f8b30a$var$directiveHandlerStacks.get($c2d5e99352f8b30a$var$currentHandlerStackKey).push(handler4) : handler4();
    };
    fullHandler.runCleanups = cleanup;
    return fullHandler;
}
var $c2d5e99352f8b30a$var$startingWith = (subject, replacement)=>({ name: name, value: value })=>{
        if (name.startsWith(subject)) name = name.replace(subject, replacement);
        return {
            name: name,
            value: value
        };
    };
var $c2d5e99352f8b30a$var$into = (i)=>i;
function $c2d5e99352f8b30a$var$toTransformedAttributes(callback = ()=>{}) {
    return ({ name: name, value: value })=>{
        let { name: newName, value: newValue } = $c2d5e99352f8b30a$var$attributeTransformers.reduce((carry, transform)=>{
            return transform(carry);
        }, {
            name: name,
            value: value
        });
        if (newName !== name) callback(newName, name);
        return {
            name: newName,
            value: newValue
        };
    };
}
var $c2d5e99352f8b30a$var$attributeTransformers = [];
function $c2d5e99352f8b30a$var$mapAttributes(callback) {
    $c2d5e99352f8b30a$var$attributeTransformers.push(callback);
}
function $c2d5e99352f8b30a$var$outNonAlpineAttributes({ name: name }) {
    return $c2d5e99352f8b30a$var$alpineAttributeRegex().test(name);
}
var $c2d5e99352f8b30a$var$alpineAttributeRegex = ()=>new RegExp(`^${$c2d5e99352f8b30a$var$prefixAsString}([^:^.]+)\\b`);
function $c2d5e99352f8b30a$var$toParsedDirectives(transformedAttributeMap, originalAttributeOverride) {
    return ({ name: name, value: value })=>{
        if (name === value) value = "";
        let typeMatch = name.match($c2d5e99352f8b30a$var$alpineAttributeRegex());
        let valueMatch = name.match(/:([a-zA-Z0-9\-_:]+)/);
        let modifiers = name.match(/\.[^.\]]+(?=[^\]]*$)/g) || [];
        let original = originalAttributeOverride || transformedAttributeMap[name] || name;
        return {
            type: typeMatch ? typeMatch[1] : null,
            value: valueMatch ? valueMatch[1] : null,
            modifiers: modifiers.map((i)=>i.replace(".", "")),
            expression: value,
            original: original
        };
    };
}
var $c2d5e99352f8b30a$var$DEFAULT = "DEFAULT";
var $c2d5e99352f8b30a$var$directiveOrder = [
    "ignore",
    "ref",
    "id",
    "data",
    "anchor",
    "bind",
    "init",
    "for",
    "model",
    "modelable",
    "transition",
    "show",
    "if",
    $c2d5e99352f8b30a$var$DEFAULT,
    "teleport"
];
function $c2d5e99352f8b30a$var$byPriority(a, b) {
    let typeA = $c2d5e99352f8b30a$var$directiveOrder.indexOf(a.type) === -1 ? $c2d5e99352f8b30a$var$DEFAULT : a.type;
    let typeB = $c2d5e99352f8b30a$var$directiveOrder.indexOf(b.type) === -1 ? $c2d5e99352f8b30a$var$DEFAULT : b.type;
    return $c2d5e99352f8b30a$var$directiveOrder.indexOf(typeA) - $c2d5e99352f8b30a$var$directiveOrder.indexOf(typeB);
}
// packages/alpinejs/src/utils/walk.js
function $c2d5e99352f8b30a$var$walk(el, callback) {
    if (typeof ShadowRoot === "function" && el instanceof ShadowRoot) {
        Array.from(el.children).forEach((el2)=>$c2d5e99352f8b30a$var$walk(el2, callback));
        return;
    }
    let skip = false;
    callback(el, ()=>skip = true);
    if (skip) return;
    let node = el.firstElementChild;
    while(node){
        $c2d5e99352f8b30a$var$walk(node, callback, false);
        node = node.nextElementSibling;
    }
}
// packages/alpinejs/src/clone.js
var $c2d5e99352f8b30a$var$isCloning = false;
function $c2d5e99352f8b30a$var$skipDuringClone(callback, fallback = ()=>{}) {
    return (...args)=>$c2d5e99352f8b30a$var$isCloning ? fallback(...args) : callback(...args);
}
function $c2d5e99352f8b30a$var$onlyDuringClone(callback) {
    return (...args)=>$c2d5e99352f8b30a$var$isCloning && callback(...args);
}
var $c2d5e99352f8b30a$var$interceptors = [];
function $c2d5e99352f8b30a$var$interceptClone(callback) {
    $c2d5e99352f8b30a$var$interceptors.push(callback);
}
function $c2d5e99352f8b30a$var$cloneNode(from, to) {
    $c2d5e99352f8b30a$var$interceptors.forEach((i)=>i(from, to));
    $c2d5e99352f8b30a$var$isCloning = true;
    $c2d5e99352f8b30a$var$dontRegisterReactiveSideEffects(()=>{
        $c2d5e99352f8b30a$var$initTree(to, (el, callback)=>{
            callback(el, ()=>{});
        });
    });
    $c2d5e99352f8b30a$var$isCloning = false;
}
var $c2d5e99352f8b30a$var$isCloningLegacy = false;
function $c2d5e99352f8b30a$var$clone(oldEl, newEl) {
    if (!newEl._x_dataStack) newEl._x_dataStack = oldEl._x_dataStack;
    $c2d5e99352f8b30a$var$isCloning = true;
    $c2d5e99352f8b30a$var$isCloningLegacy = true;
    $c2d5e99352f8b30a$var$dontRegisterReactiveSideEffects(()=>{
        $c2d5e99352f8b30a$var$cloneTree(newEl);
    });
    $c2d5e99352f8b30a$var$isCloning = false;
    $c2d5e99352f8b30a$var$isCloningLegacy = false;
}
function $c2d5e99352f8b30a$var$cloneTree(el) {
    let hasRunThroughFirstEl = false;
    let shallowWalker = (el2, callback)=>{
        $c2d5e99352f8b30a$var$walk(el2, (el3, skip)=>{
            if (hasRunThroughFirstEl && $c2d5e99352f8b30a$var$isRoot(el3)) return skip();
            hasRunThroughFirstEl = true;
            callback(el3, skip);
        });
    };
    $c2d5e99352f8b30a$var$initTree(el, shallowWalker);
}
function $c2d5e99352f8b30a$var$dontRegisterReactiveSideEffects(callback) {
    let cache = $c2d5e99352f8b30a$var$effect;
    $c2d5e99352f8b30a$var$overrideEffect((callback2, el)=>{
        let storedEffect = cache(callback2);
        $c2d5e99352f8b30a$var$release(storedEffect);
        return ()=>{};
    });
    callback();
    $c2d5e99352f8b30a$var$overrideEffect(cache);
}
// packages/alpinejs/src/deferInit.js
var $c2d5e99352f8b30a$var$activeDefers = 0;
function $c2d5e99352f8b30a$var$deferInit(el, promise) {
    let record = el._x_deferInit;
    if (!record) {
        record = el._x_deferInit = {
            pending: 0,
            ownsIgnore: !el._x_ignore,
            queuedAttributes: /* @__PURE__ */ new Map()
        };
        if (record.ownsIgnore) el._x_ignore = true;
        $c2d5e99352f8b30a$var$activeDefers++;
    }
    record.pending++;
    Promise.resolve(promise).catch((error2)=>{
        try {
            $c2d5e99352f8b30a$var$handleError(error2, el);
        } catch (error3) {
            setTimeout(()=>{
                throw error3;
            }, 0);
        }
    }).then(()=>$c2d5e99352f8b30a$var$settle(el, record));
}
function $c2d5e99352f8b30a$var$settle(el, record) {
    record.pending--;
    if (record.pending > 0) return;
    $c2d5e99352f8b30a$var$flushPendingMutations();
    if (record.pending > 0) return;
    if (el._x_deferInit !== record) return;
    delete el._x_deferInit;
    if (record.ownsIgnore) delete el._x_ignore;
    $c2d5e99352f8b30a$var$activeDefers--;
    if (!el.isConnected) return;
    $c2d5e99352f8b30a$var$replayQueuedAttributes(record);
    $c2d5e99352f8b30a$var$initTree(el);
}
function $c2d5e99352f8b30a$var$queueAttributesForDeferredTree(el, attrs) {
    if ($c2d5e99352f8b30a$var$activeDefers === 0) return false;
    let root = $c2d5e99352f8b30a$var$findClosest(el, (i)=>i._x_deferInit);
    if (!root) return false;
    $c2d5e99352f8b30a$var$queueInto(root._x_deferInit, el, attrs.map(({ name: name })=>name));
    return true;
}
function $c2d5e99352f8b30a$var$queueInto(record, el, names) {
    let entry = record.queuedAttributes.get(el);
    if (!entry || entry.marker !== el._x_marker) {
        entry = {
            marker: el._x_marker,
            names: /* @__PURE__ */ new Set()
        };
        record.queuedAttributes.set(el, entry);
    }
    names.forEach((name)=>entry.names.add(name));
}
function $c2d5e99352f8b30a$var$replayQueuedAttributes(record) {
    record.queuedAttributes.forEach((entry, el)=>{
        if (!el.isConnected) return;
        if (!el._x_marker) return;
        if (el._x_marker !== entry.marker) return;
        let suspendedAncestor = $c2d5e99352f8b30a$var$findClosest(el, (i)=>i._x_deferInit);
        if (suspendedAncestor) {
            $c2d5e99352f8b30a$var$queueInto(suspendedAncestor._x_deferInit, el, Array.from(entry.names));
            return;
        }
        let attrs = Array.from(entry.names).filter((name)=>el.hasAttribute(name)).map((name)=>({
                name: name,
                value: el.getAttribute(name)
            }));
        if (attrs.length === 0) return;
        $c2d5e99352f8b30a$var$directives(el, attrs).forEach((handle)=>handle());
    });
}
$c2d5e99352f8b30a$var$interceptClone((from, to)=>{
    if ($c2d5e99352f8b30a$var$activeDefers === 0) return;
    if (!from || from.nodeType !== 1 || !to || to.nodeType !== 1) return;
    if ($c2d5e99352f8b30a$var$findClosest(from, (i)=>i._x_deferInit)) to._x_ignore = true;
});
// packages/alpinejs/src/utils/dispatch.js
function $c2d5e99352f8b30a$var$dispatch(el, name, detail = {}, options = {}) {
    return el.dispatchEvent(new CustomEvent(name, {
        detail: detail,
        bubbles: true,
        // Allows events to pass the shadow DOM barrier.
        composed: true,
        cancelable: true,
        // Allows overriding the default event options.
        ...options
    }));
}
// packages/alpinejs/src/utils/warn.js
function $c2d5e99352f8b30a$var$warn(message, ...args) {
    console.warn(`Alpine Warning: ${message}`, ...args);
}
// packages/alpinejs/src/lifecycle.js
var $c2d5e99352f8b30a$var$started = false;
function $c2d5e99352f8b30a$var$start() {
    if ($c2d5e99352f8b30a$var$started) $c2d5e99352f8b30a$var$warn("Alpine has already been initialized on this page. Calling Alpine.start() more than once can cause problems.");
    $c2d5e99352f8b30a$var$started = true;
    if (!document.body) $c2d5e99352f8b30a$var$warn("Unable to initialize. Trying to load Alpine before `<body>` is available. Did you forget to add `defer` in Alpine's `<script>` tag?");
    $c2d5e99352f8b30a$var$dispatch(document, "alpine:init");
    $c2d5e99352f8b30a$var$dispatch(document, "alpine:initializing");
    $c2d5e99352f8b30a$var$startObservingMutations();
    $c2d5e99352f8b30a$var$onElAdded((el)=>$c2d5e99352f8b30a$var$initTree(el, $c2d5e99352f8b30a$var$walk));
    $c2d5e99352f8b30a$var$onElRemoved((el)=>$c2d5e99352f8b30a$var$destroyTree(el));
    $c2d5e99352f8b30a$var$onAttributesAdded((el, attrs)=>{
        if ($c2d5e99352f8b30a$var$queueAttributesForDeferredTree(el, attrs)) return;
        $c2d5e99352f8b30a$var$directives(el, attrs).forEach((handle)=>handle());
    });
    let outNestedComponents = (el)=>!$c2d5e99352f8b30a$var$closestRoot(el.parentElement, true);
    Array.from(document.querySelectorAll($c2d5e99352f8b30a$var$allSelectors().join(","))).filter(outNestedComponents).forEach((el)=>{
        $c2d5e99352f8b30a$var$initTree(el);
    });
    $c2d5e99352f8b30a$var$dispatch(document, "alpine:initialized");
    setTimeout(()=>{
        $c2d5e99352f8b30a$var$warnAboutMissingPlugins();
    });
}
var $c2d5e99352f8b30a$var$rootSelectorCallbacks = [];
var $c2d5e99352f8b30a$var$initSelectorCallbacks = [];
function $c2d5e99352f8b30a$var$rootSelectors() {
    return $c2d5e99352f8b30a$var$rootSelectorCallbacks.map((fn)=>fn());
}
function $c2d5e99352f8b30a$var$allSelectors() {
    return $c2d5e99352f8b30a$var$rootSelectorCallbacks.concat($c2d5e99352f8b30a$var$initSelectorCallbacks).map((fn)=>fn());
}
function $c2d5e99352f8b30a$var$addRootSelector(selectorCallback) {
    $c2d5e99352f8b30a$var$rootSelectorCallbacks.push(selectorCallback);
}
function $c2d5e99352f8b30a$var$addInitSelector(selectorCallback) {
    $c2d5e99352f8b30a$var$initSelectorCallbacks.push(selectorCallback);
}
function $c2d5e99352f8b30a$var$closestRoot(el, includeInitSelectors = false) {
    return $c2d5e99352f8b30a$var$findClosest(el, (element)=>{
        const selectors = includeInitSelectors ? $c2d5e99352f8b30a$var$allSelectors() : $c2d5e99352f8b30a$var$rootSelectors();
        if (selectors.some((selector)=>element.matches(selector))) return true;
    });
}
function $c2d5e99352f8b30a$var$findClosest(el, callback) {
    if (!el) return;
    if (callback(el)) return el;
    if (el._x_teleportBack) return $c2d5e99352f8b30a$var$findClosest(el._x_teleportBack, callback);
    if (el.parentNode instanceof ShadowRoot) return $c2d5e99352f8b30a$var$findClosest(el.parentNode.host, callback);
    if (!el.parentElement) return;
    return $c2d5e99352f8b30a$var$findClosest(el.parentElement, callback);
}
function $c2d5e99352f8b30a$var$isRoot(el) {
    return $c2d5e99352f8b30a$var$rootSelectors().some((selector)=>el.matches(selector));
}
var $c2d5e99352f8b30a$var$initInterceptors2 = [];
function $c2d5e99352f8b30a$var$interceptInit(callback) {
    $c2d5e99352f8b30a$var$initInterceptors2.push(callback);
}
var $c2d5e99352f8b30a$var$markerDispenser = 1;
function $c2d5e99352f8b30a$var$initTree(el, walker = $c2d5e99352f8b30a$var$walk, intercept = ()=>{}) {
    if ($c2d5e99352f8b30a$var$findClosest(el, (i)=>i._x_ignore)) return;
    $c2d5e99352f8b30a$var$deferHandlingDirectives(()=>{
        walker(el, (el2, skip)=>{
            if (el2._x_marker) return;
            intercept(el2, skip);
            $c2d5e99352f8b30a$var$initInterceptors2.forEach((i)=>i(el2, skip));
            $c2d5e99352f8b30a$var$directives(el2, el2.attributes).forEach((handle)=>handle());
            if (!el2._x_ignore) el2._x_marker = $c2d5e99352f8b30a$var$markerDispenser++;
            el2._x_ignore && skip();
        });
    });
}
function $c2d5e99352f8b30a$var$destroyTree(root, walker = $c2d5e99352f8b30a$var$walk) {
    walker(root, (el)=>{
        $c2d5e99352f8b30a$var$cleanupElement(el);
        $c2d5e99352f8b30a$var$cleanupAttributes(el);
        delete el._x_marker;
    });
}
function $c2d5e99352f8b30a$var$warnAboutMissingPlugins() {
    let pluginDirectives = [
        [
            "ui",
            "dialog",
            [
                "[x-dialog], [x-popover]"
            ]
        ],
        [
            "anchor",
            "anchor",
            [
                "[x-anchor]"
            ]
        ],
        [
            "sort",
            "sort",
            [
                "[x-sort]"
            ]
        ]
    ];
    pluginDirectives.forEach(([plugin2, directive2, selectors])=>{
        if ($c2d5e99352f8b30a$var$directiveExists(directive2)) return;
        selectors.some((selector)=>{
            if (document.querySelector(selector)) {
                $c2d5e99352f8b30a$var$warn(`found "${selector}", but missing ${plugin2} plugin`);
                return true;
            }
        });
    });
}
// packages/alpinejs/src/nextTick.js
var $c2d5e99352f8b30a$var$tickStack = [];
var $c2d5e99352f8b30a$var$isHolding = false;
function $c2d5e99352f8b30a$var$nextTick(callback = ()=>{}) {
    queueMicrotask(()=>{
        $c2d5e99352f8b30a$var$isHolding || setTimeout(()=>{
            $c2d5e99352f8b30a$var$releaseNextTicks();
        });
    });
    return new Promise((res)=>{
        $c2d5e99352f8b30a$var$tickStack.push(()=>{
            callback();
            res();
        });
    });
}
function $c2d5e99352f8b30a$var$releaseNextTicks() {
    $c2d5e99352f8b30a$var$isHolding = false;
    while($c2d5e99352f8b30a$var$tickStack.length)$c2d5e99352f8b30a$var$tickStack.shift()();
}
function $c2d5e99352f8b30a$var$holdNextTicks() {
    $c2d5e99352f8b30a$var$isHolding = true;
}
// packages/alpinejs/src/utils/classes.js
function $c2d5e99352f8b30a$var$setClasses(el, value) {
    if (Array.isArray(value)) return $c2d5e99352f8b30a$var$setClassesFromString(el, value.join(" "));
    else if (typeof value === "object" && value !== null) return $c2d5e99352f8b30a$var$setClassesFromObject(el, value);
    else if (typeof value === "function") return $c2d5e99352f8b30a$var$setClasses(el, value());
    return $c2d5e99352f8b30a$var$setClassesFromString(el, value);
}
function $c2d5e99352f8b30a$var$splitClasses(classString) {
    return classString.split(/\s/).filter(Boolean);
}
function $c2d5e99352f8b30a$var$setClassesFromString(el, classString) {
    let missingClasses = (classString2)=>$c2d5e99352f8b30a$var$splitClasses(classString2).filter((i)=>!el.classList.contains(i)).filter(Boolean);
    let addClassesAndReturnUndo = (classes)=>{
        el.classList.add(...classes);
        return ()=>{
            el.classList.remove(...classes);
        };
    };
    classString = classString === true ? classString = "" : classString || "";
    return addClassesAndReturnUndo(missingClasses(classString));
}
function $c2d5e99352f8b30a$var$setClassesFromObject(el, classObject) {
    let forAdd = Object.entries(classObject).flatMap(([classString, bool])=>bool ? $c2d5e99352f8b30a$var$splitClasses(classString) : false).filter(Boolean);
    let forRemove = Object.entries(classObject).flatMap(([classString, bool])=>!bool ? $c2d5e99352f8b30a$var$splitClasses(classString) : false).filter(Boolean);
    let added = [];
    let removed = [];
    forRemove.forEach((i)=>{
        if (el.classList.contains(i)) {
            el.classList.remove(i);
            removed.push(i);
        }
    });
    forAdd.forEach((i)=>{
        if (!el.classList.contains(i)) {
            el.classList.add(i);
            added.push(i);
        }
    });
    return ()=>{
        removed.forEach((i)=>el.classList.add(i));
        added.forEach((i)=>el.classList.remove(i));
    };
}
// packages/alpinejs/src/utils/styles.js
function $c2d5e99352f8b30a$var$setStyles(el, value) {
    if (typeof value === "object" && value !== null) return $c2d5e99352f8b30a$var$setStylesFromObject(el, value);
    return $c2d5e99352f8b30a$var$setStylesFromString(el, value);
}
function $c2d5e99352f8b30a$var$setStylesFromObject(el, value) {
    let previousStyles = {};
    Object.entries(value).forEach(([key, value2])=>{
        previousStyles[key] = el.style[key];
        if (!key.startsWith("--")) key = $c2d5e99352f8b30a$var$kebabCase(key);
        el.style.setProperty(key, value2);
    });
    setTimeout(()=>{
        if (el.style.length === 0) el.removeAttribute("style");
    });
    return ()=>{
        $c2d5e99352f8b30a$var$setStyles(el, previousStyles);
    };
}
function $c2d5e99352f8b30a$var$setStylesFromString(el, value) {
    let cache = el.getAttribute("style", value);
    el.setAttribute("style", value);
    return ()=>{
        el.setAttribute("style", cache || "");
    };
}
function $c2d5e99352f8b30a$var$kebabCase(subject) {
    return subject.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}
// packages/alpinejs/src/utils/once.js
function $c2d5e99352f8b30a$var$once(callback, fallback = ()=>{}) {
    let called = false;
    return function() {
        if (!called) {
            called = true;
            callback.apply(this, arguments);
        } else fallback.apply(this, arguments);
    };
}
// packages/alpinejs/src/directives/x-transition.js
$c2d5e99352f8b30a$var$directive("transition", (el, { value: value, modifiers: modifiers, expression: expression }, { evaluate: evaluate2 })=>{
    if (typeof expression === "function") expression = evaluate2(expression);
    if (expression === false) return;
    if (!expression || typeof expression === "boolean") $c2d5e99352f8b30a$var$registerTransitionsFromHelper(el, modifiers, value);
    else $c2d5e99352f8b30a$var$registerTransitionsFromClassString(el, expression, value);
});
function $c2d5e99352f8b30a$var$registerTransitionsFromClassString(el, classString, stage) {
    $c2d5e99352f8b30a$var$registerTransitionObject(el, $c2d5e99352f8b30a$var$setClasses, "");
    let directiveStorageMap = {
        "enter": (classes)=>{
            el._x_transition.enter.during = classes;
        },
        "enter-start": (classes)=>{
            el._x_transition.enter.start = classes;
        },
        "enter-end": (classes)=>{
            el._x_transition.enter.end = classes;
        },
        "leave": (classes)=>{
            el._x_transition.leave.during = classes;
        },
        "leave-start": (classes)=>{
            el._x_transition.leave.start = classes;
        },
        "leave-end": (classes)=>{
            el._x_transition.leave.end = classes;
        }
    };
    directiveStorageMap[stage](classString);
}
function $c2d5e99352f8b30a$var$registerTransitionsFromHelper(el, modifiers, stage) {
    $c2d5e99352f8b30a$var$registerTransitionObject(el, $c2d5e99352f8b30a$var$setStyles);
    let doesntSpecify = !modifiers.includes("in") && !modifiers.includes("out") && !stage;
    let transitioningIn = doesntSpecify || modifiers.includes("in") || [
        "enter"
    ].includes(stage);
    let transitioningOut = doesntSpecify || modifiers.includes("out") || [
        "leave"
    ].includes(stage);
    if (modifiers.includes("in") && !doesntSpecify) modifiers = modifiers.filter((i, index)=>index < modifiers.indexOf("out"));
    if (modifiers.includes("out") && !doesntSpecify) modifiers = modifiers.filter((i, index)=>index > modifiers.indexOf("out"));
    let wantsAll = !modifiers.includes("opacity") && !modifiers.includes("scale");
    let wantsOpacity = wantsAll || modifiers.includes("opacity");
    let wantsScale = wantsAll || modifiers.includes("scale");
    let opacityValue = wantsOpacity ? 0 : 1;
    let scaleValue = wantsScale ? $c2d5e99352f8b30a$var$modifierValue(modifiers, "scale", 95) / 100 : 1;
    let delay = $c2d5e99352f8b30a$var$modifierValue(modifiers, "delay", 0) / 1e3;
    let origin = $c2d5e99352f8b30a$var$modifierValue(modifiers, "origin", "center");
    let property = "opacity, transform";
    let durationIn = $c2d5e99352f8b30a$var$modifierValue(modifiers, "duration", 150) / 1e3;
    let durationOut = $c2d5e99352f8b30a$var$modifierValue(modifiers, "duration", 75) / 1e3;
    let easing = `cubic-bezier(0.4, 0.0, 0.2, 1)`;
    if (transitioningIn) {
        el._x_transition.enter.during = {
            transformOrigin: origin,
            transitionDelay: `${delay}s`,
            transitionProperty: property,
            transitionDuration: `${durationIn}s`,
            transitionTimingFunction: easing
        };
        el._x_transition.enter.start = {
            opacity: opacityValue,
            transform: `scale(${scaleValue})`
        };
        el._x_transition.enter.end = {
            opacity: 1,
            transform: `scale(1)`
        };
    }
    if (transitioningOut) {
        el._x_transition.leave.during = {
            transformOrigin: origin,
            transitionDelay: `${delay}s`,
            transitionProperty: property,
            transitionDuration: `${durationOut}s`,
            transitionTimingFunction: easing
        };
        el._x_transition.leave.start = {
            opacity: 1,
            transform: `scale(1)`
        };
        el._x_transition.leave.end = {
            opacity: opacityValue,
            transform: `scale(${scaleValue})`
        };
    }
}
function $c2d5e99352f8b30a$var$registerTransitionObject(el, setFunction, defaultValue = {}) {
    if (!el._x_transition) el._x_transition = {
        enter: {
            during: defaultValue,
            start: defaultValue,
            end: defaultValue
        },
        leave: {
            during: defaultValue,
            start: defaultValue,
            end: defaultValue
        },
        in (before = ()=>{}, after = ()=>{}) {
            $c2d5e99352f8b30a$var$transition(el, setFunction, {
                during: this.enter.during,
                start: this.enter.start,
                end: this.enter.end
            }, before, after);
        },
        out (before = ()=>{}, after = ()=>{}) {
            $c2d5e99352f8b30a$var$transition(el, setFunction, {
                during: this.leave.during,
                start: this.leave.start,
                end: this.leave.end
            }, before, after);
        }
    };
}
window.Element.prototype._x_toggleAndCascadeWithTransitions = function(el, value, show, hide) {
    const nextTick2 = document.visibilityState === "visible" ? requestAnimationFrame : setTimeout;
    let clickAwayCompatibleShow = ()=>nextTick2(show);
    if (value) {
        if (el._x_transition && (el._x_transition.enter || el._x_transition.leave)) el._x_transition.enter && (Object.entries(el._x_transition.enter.during).length || Object.entries(el._x_transition.enter.start).length || Object.entries(el._x_transition.enter.end).length) ? el._x_transition.in(show) : clickAwayCompatibleShow();
        else el._x_transition ? el._x_transition.in(show) : clickAwayCompatibleShow();
        return;
    }
    el._x_hidePromise = el._x_transition ? new Promise((resolve, reject)=>{
        el._x_transition.out(()=>{}, ()=>resolve(hide));
        el._x_transitioning && el._x_transitioning.beforeCancel(()=>reject({
                isFromCancelledTransition: true
            }));
    }) : Promise.resolve(hide);
    queueMicrotask(()=>{
        let closest = $c2d5e99352f8b30a$var$closestHide(el);
        if (closest) {
            if (!closest._x_hideChildren) closest._x_hideChildren = [];
            closest._x_hideChildren.push(el);
        } else nextTick2(()=>{
            let hideAfterChildren = (el2)=>{
                let carry = Promise.all([
                    el2._x_hidePromise,
                    ...(el2._x_hideChildren || []).map(hideAfterChildren)
                ]).then(([i])=>i?.());
                delete el2._x_hidePromise;
                delete el2._x_hideChildren;
                return carry;
            };
            hideAfterChildren(el).catch((e)=>{
                if (!e.isFromCancelledTransition) throw e;
            });
        });
    });
};
function $c2d5e99352f8b30a$var$closestHide(el) {
    let parent = el.parentNode;
    if (!parent) return;
    return parent._x_hidePromise ? parent : $c2d5e99352f8b30a$var$closestHide(parent);
}
function $c2d5e99352f8b30a$var$transition(el, setFunction, { during: during, start: start2, end: end } = {}, before = ()=>{}, after = ()=>{}) {
    if (el._x_transitioning) el._x_transitioning.cancel();
    if (Object.keys(during).length === 0 && Object.keys(start2).length === 0 && Object.keys(end).length === 0) {
        before();
        after();
        return;
    }
    let undoStart, undoDuring, undoEnd;
    $c2d5e99352f8b30a$var$performTransition(el, {
        start () {
            undoStart = setFunction(el, start2);
        },
        during () {
            undoDuring = setFunction(el, during);
        },
        before: before,
        end () {
            undoStart();
            undoEnd = setFunction(el, end);
        },
        after: after,
        cleanup () {
            undoDuring();
            undoEnd();
        }
    });
}
function $c2d5e99352f8b30a$var$performTransition(el, stages) {
    let interrupted, reachedBefore, reachedEnd;
    let finish = $c2d5e99352f8b30a$var$once(()=>{
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            interrupted = true;
            if (!reachedBefore) stages.before();
            if (!reachedEnd) {
                stages.end();
                $c2d5e99352f8b30a$var$releaseNextTicks();
            }
            stages.after();
            if (el.isConnected) stages.cleanup();
            delete el._x_transitioning;
        });
    });
    el._x_transitioning = {
        beforeCancels: [],
        beforeCancel (callback) {
            this.beforeCancels.push(callback);
        },
        cancel: $c2d5e99352f8b30a$var$once(function() {
            while(this.beforeCancels.length)this.beforeCancels.shift()();
            finish();
        }),
        finish: finish
    };
    $c2d5e99352f8b30a$var$mutateDom(()=>{
        stages.start();
        stages.during();
    });
    $c2d5e99352f8b30a$var$holdNextTicks();
    requestAnimationFrame(()=>{
        if (interrupted) return;
        let duration = Number(getComputedStyle(el).transitionDuration.replace(/,.*/, "").replace("s", "")) * 1e3;
        let delay = Number(getComputedStyle(el).transitionDelay.replace(/,.*/, "").replace("s", "")) * 1e3;
        if (duration === 0) duration = Number(getComputedStyle(el).animationDuration.replace("s", "")) * 1e3;
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            stages.before();
        });
        reachedBefore = true;
        requestAnimationFrame(()=>{
            if (interrupted) return;
            $c2d5e99352f8b30a$var$mutateDom(()=>{
                stages.end();
            });
            $c2d5e99352f8b30a$var$releaseNextTicks();
            setTimeout(el._x_transitioning.finish, duration + delay);
            reachedEnd = true;
        });
    });
}
function $c2d5e99352f8b30a$var$modifierValue(modifiers, key, fallback) {
    if (modifiers.indexOf(key) === -1) return fallback;
    const rawValue = modifiers[modifiers.indexOf(key) + 1];
    if (!rawValue) return fallback;
    if (key === "scale") {
        if (isNaN(rawValue)) return fallback;
    }
    if (key === "duration" || key === "delay") {
        let match = rawValue.match(/([0-9]+)ms/);
        if (match) return match[1];
    }
    if (key === "origin") {
        if ([
            "top",
            "right",
            "left",
            "center",
            "bottom"
        ].includes(modifiers[modifiers.indexOf(key) + 2])) return [
            rawValue,
            modifiers[modifiers.indexOf(key) + 2]
        ].join(" ");
    }
    return rawValue;
}
// packages/alpinejs/src/utils/bind.js
function $c2d5e99352f8b30a$var$bind(el, name, value, modifiers = []) {
    if (!el._x_bindings) el._x_bindings = $c2d5e99352f8b30a$var$reactive({});
    el._x_bindings[name] = value;
    name = modifiers.includes("camel") ? $c2d5e99352f8b30a$var$camelCase(name) : name;
    switch(name){
        case "value":
            $c2d5e99352f8b30a$var$bindInputValue(el, value);
            break;
        case "style":
            $c2d5e99352f8b30a$var$bindStyles(el, value);
            break;
        case "class":
            $c2d5e99352f8b30a$var$bindClasses(el, value);
            break;
        case "selected":
        case "checked":
            $c2d5e99352f8b30a$var$bindAttributeAndProperty(el, name, value);
            break;
        default:
            $c2d5e99352f8b30a$var$bindAttribute(el, name, value);
            break;
    }
}
function $c2d5e99352f8b30a$var$bindInputValue(el, value) {
    if ($c2d5e99352f8b30a$var$isRadio(el)) {
        if (el.attributes.value === void 0) el.value = value;
    } else if ($c2d5e99352f8b30a$var$isCheckbox(el)) {
        if (Number.isInteger(value)) el.value = value;
        else if (!Array.isArray(value) && typeof value !== "boolean" && ![
            null,
            void 0
        ].includes(value)) el.value = String(value);
        else if (Array.isArray(value)) el.checked = value.some((val)=>$c2d5e99352f8b30a$var$checkedAttrLooseCompare(val, el.value));
        else el.checked = !!value;
    } else if (el.tagName === "SELECT") $c2d5e99352f8b30a$var$updateSelect(el, value);
    else if (el.tagName === "OPTION") $c2d5e99352f8b30a$var$bindAttribute(el, "value", value);
    else {
        if (el.value === value && (typeof value !== "object" || value === null)) return;
        el.value = value === void 0 ? "" : value;
    }
}
function $c2d5e99352f8b30a$var$bindClasses(el, value) {
    if (el._x_undoAddedClasses) el._x_undoAddedClasses();
    el._x_undoAddedClasses = $c2d5e99352f8b30a$var$setClasses(el, value);
}
function $c2d5e99352f8b30a$var$bindStyles(el, value) {
    if (el._x_undoAddedStyles) el._x_undoAddedStyles();
    el._x_undoAddedStyles = $c2d5e99352f8b30a$var$setStyles(el, value);
}
function $c2d5e99352f8b30a$var$bindAttributeAndProperty(el, name, value) {
    $c2d5e99352f8b30a$var$bindAttribute(el, name, value);
    $c2d5e99352f8b30a$var$setPropertyIfChanged(el, name, value);
}
function $c2d5e99352f8b30a$var$bindAttribute(el, name, value) {
    if ([
        null,
        void 0,
        false
    ].includes(value) && $c2d5e99352f8b30a$var$attributeShouldntBePreservedIfFalsy(name)) el.removeAttribute(name);
    else {
        if ($c2d5e99352f8b30a$var$isBooleanAttr(name)) value = name;
        if ($c2d5e99352f8b30a$var$isObjectAttr(value)) value = JSON.stringify(value);
        $c2d5e99352f8b30a$var$setIfChanged(el, name, value);
    }
}
function $c2d5e99352f8b30a$var$setIfChanged(el, attrName, value) {
    if (el.getAttribute(attrName) != value) el.setAttribute(attrName, value);
}
function $c2d5e99352f8b30a$var$setPropertyIfChanged(el, propName, value) {
    if (el[propName] !== value) el[propName] = value;
}
function $c2d5e99352f8b30a$var$updateSelect(el, value) {
    const arrayWrappedValue = [].concat(value).map((value2)=>{
        return value2 + "";
    });
    Array.from(el.options).forEach((option)=>{
        option.selected = arrayWrappedValue.includes(option.value);
    });
}
function $c2d5e99352f8b30a$var$camelCase(subject) {
    return subject.toLowerCase().replace(/-(\w)/g, (match, char)=>char.toUpperCase());
}
function $c2d5e99352f8b30a$var$checkedAttrLooseCompare(valueA, valueB) {
    return valueA == valueB;
}
function $c2d5e99352f8b30a$var$safeParseBoolean(rawValue) {
    if ([
        1,
        "1",
        "true",
        "on",
        "yes",
        true
    ].includes(rawValue)) return true;
    if ([
        0,
        "0",
        "false",
        "off",
        "no",
        false
    ].includes(rawValue)) return false;
    return rawValue ? Boolean(rawValue) : null;
}
var $c2d5e99352f8b30a$var$booleanAttributes = /* @__PURE__ */ new Set([
    "allowfullscreen",
    "async",
    "autofocus",
    "autoplay",
    "checked",
    "controls",
    "default",
    "defer",
    "disabled",
    "formnovalidate",
    "inert",
    "ismap",
    "itemscope",
    "loop",
    "multiple",
    "muted",
    "nomodule",
    "novalidate",
    "open",
    "playsinline",
    "readonly",
    "required",
    "reversed",
    "selected",
    "shadowrootclonable",
    "shadowrootdelegatesfocus",
    "shadowrootserializable"
]);
function $c2d5e99352f8b30a$var$isBooleanAttr(attrName) {
    return $c2d5e99352f8b30a$var$booleanAttributes.has(attrName);
}
function $c2d5e99352f8b30a$var$attributeShouldntBePreservedIfFalsy(name) {
    return ![
        "aria-pressed",
        "aria-checked",
        "aria-expanded",
        "aria-selected"
    ].includes(name);
}
function $c2d5e99352f8b30a$var$isObjectAttr(value) {
    return typeof value === "object" && value !== null;
}
function $c2d5e99352f8b30a$var$getBinding(el, name, fallback) {
    if (el._x_bindings && el._x_bindings[name] !== void 0) return el._x_bindings[name];
    return $c2d5e99352f8b30a$var$getAttributeBinding(el, name, fallback);
}
function $c2d5e99352f8b30a$var$extractProp(el, name, fallback, extract = true) {
    if (el._x_bindings && el._x_bindings[name] !== void 0) return el._x_bindings[name];
    if (el._x_inlineBindings && el._x_inlineBindings[name] !== void 0) {
        let binding = el._x_inlineBindings[name];
        binding.extract = extract;
        return $c2d5e99352f8b30a$var$dontAutoEvaluateFunctions(()=>{
            return $c2d5e99352f8b30a$var$evaluate(el, binding.expression);
        });
    }
    return $c2d5e99352f8b30a$var$getAttributeBinding(el, name, fallback);
}
function $c2d5e99352f8b30a$var$getAttributeBinding(el, name, fallback) {
    let attr = el.getAttribute(name);
    if (attr === null) return typeof fallback === "function" ? fallback() : fallback;
    if (attr === "") return true;
    if ($c2d5e99352f8b30a$var$isBooleanAttr(name)) return !![
        name,
        "true"
    ].includes(attr);
    return attr;
}
function $c2d5e99352f8b30a$var$isCheckbox(el) {
    return el.type === "checkbox" || el.localName === "ui-checkbox" || el.localName === "ui-switch";
}
function $c2d5e99352f8b30a$var$isRadio(el) {
    return el.type === "radio" || el.localName === "ui-radio";
}
// packages/alpinejs/src/utils/debounce.js
function $c2d5e99352f8b30a$var$debounce(func, wait) {
    let timeout;
    return function() {
        const context = this, args = arguments;
        const later = function() {
            timeout = null;
            func.apply(context, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
// packages/alpinejs/src/utils/throttle.js
function $c2d5e99352f8b30a$var$throttle(func, limit) {
    let inThrottle;
    return function() {
        let context = this, args = arguments;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(()=>inThrottle = false, limit);
        }
    };
}
// packages/alpinejs/src/entangle.js
function $c2d5e99352f8b30a$var$entangle({ get: outerGet, set: outerSet }, { get: innerGet, set: innerSet }) {
    let firstRun = true;
    let outerHash;
    let innerHash;
    let reference = $c2d5e99352f8b30a$var$effect(()=>{
        let outer = outerGet();
        let inner = innerGet();
        if (firstRun) {
            innerSet($c2d5e99352f8b30a$var$cloneIfObject(outer));
            firstRun = false;
        } else {
            let outerHashLatest = JSON.stringify(outer);
            let innerHashLatest = JSON.stringify(inner);
            if (outerHashLatest !== outerHash) innerSet($c2d5e99352f8b30a$var$cloneIfObject(outer));
            else if (outerHashLatest !== innerHashLatest) outerSet($c2d5e99352f8b30a$var$cloneIfObject(inner));
        }
        outerHash = JSON.stringify(outerGet());
        innerHash = JSON.stringify(innerGet());
    });
    return ()=>{
        $c2d5e99352f8b30a$var$dequeueJob(reference);
        $c2d5e99352f8b30a$var$release(reference);
    };
}
function $c2d5e99352f8b30a$var$cloneIfObject(value) {
    return typeof value === "object" ? JSON.parse(JSON.stringify(value)) : value;
}
// packages/alpinejs/src/plugin.js
function $c2d5e99352f8b30a$var$plugin(callback) {
    let callbacks = Array.isArray(callback) ? callback : [
        callback
    ];
    callbacks.forEach((i)=>i($c2d5e99352f8b30a$var$alpine_default));
}
// packages/alpinejs/src/store.js
var $c2d5e99352f8b30a$var$stores = {};
var $c2d5e99352f8b30a$var$isReactive = false;
function $c2d5e99352f8b30a$var$store(name, value) {
    if (!$c2d5e99352f8b30a$var$isReactive) {
        $c2d5e99352f8b30a$var$stores = $c2d5e99352f8b30a$var$reactive($c2d5e99352f8b30a$var$stores);
        $c2d5e99352f8b30a$var$isReactive = true;
    }
    if (value === void 0) return $c2d5e99352f8b30a$var$stores[name];
    $c2d5e99352f8b30a$var$stores[name] = value;
    if (typeof value === "object" && value !== null && value._x_interceptor) $c2d5e99352f8b30a$var$stores[name] = value.initialize($c2d5e99352f8b30a$var$stores, name, name, ()=>{});
    else $c2d5e99352f8b30a$var$initInterceptors($c2d5e99352f8b30a$var$stores[name]);
    if (typeof value === "object" && value !== null && value.hasOwnProperty("init") && typeof value.init === "function") $c2d5e99352f8b30a$var$stores[name].init();
}
function $c2d5e99352f8b30a$var$getStores() {
    return $c2d5e99352f8b30a$var$stores;
}
// packages/alpinejs/src/binds.js
var $c2d5e99352f8b30a$var$binds = {};
function $c2d5e99352f8b30a$var$bind2(name, bindings) {
    let getBindings = typeof bindings !== "function" ? ()=>bindings : bindings;
    if (name instanceof Element) return $c2d5e99352f8b30a$var$applyBindingsObject(name, getBindings());
    else $c2d5e99352f8b30a$var$binds[name] = getBindings;
    return ()=>{};
}
function $c2d5e99352f8b30a$var$injectBindingProviders(obj) {
    Object.entries($c2d5e99352f8b30a$var$binds).forEach(([name, callback])=>{
        Object.defineProperty(obj, name, {
            get () {
                return (...args)=>{
                    return callback(...args);
                };
            }
        });
    });
    return obj;
}
function $c2d5e99352f8b30a$var$applyBindingsObject(el, obj, original) {
    let cleanupRunners = [];
    while(cleanupRunners.length)cleanupRunners.pop()();
    let attributes = Object.entries(obj).map(([name, value])=>({
            name: name,
            value: value
        }));
    let staticAttributes = $c2d5e99352f8b30a$var$attributesOnly(attributes);
    attributes = attributes.map((attribute)=>{
        if (staticAttributes.find((attr)=>attr.name === attribute.name)) return {
            name: `x-bind:${attribute.name}`,
            value: JSON.stringify(String(attribute.value))
        };
        return attribute;
    });
    $c2d5e99352f8b30a$var$directives(el, attributes, original).map((handle)=>{
        cleanupRunners.push(handle.runCleanups);
        handle();
    });
    return ()=>{
        while(cleanupRunners.length)cleanupRunners.pop()();
    };
}
// packages/alpinejs/src/datas.js
var $c2d5e99352f8b30a$var$datas = {};
function $c2d5e99352f8b30a$var$data(name, callback) {
    $c2d5e99352f8b30a$var$datas[name] = callback;
}
function $c2d5e99352f8b30a$var$injectDataProviders(obj, context) {
    Object.entries($c2d5e99352f8b30a$var$datas).forEach(([name, callback])=>{
        Object.defineProperty(obj, name, {
            get () {
                return (...args)=>{
                    return callback.bind(context)(...args);
                };
            },
            enumerable: false
        });
    });
    return obj;
}
// packages/alpinejs/src/alpine.js
var $c2d5e99352f8b30a$var$Alpine = {
    get reactive () {
        return $c2d5e99352f8b30a$var$reactive;
    },
    get release () {
        return $c2d5e99352f8b30a$var$release;
    },
    get effect () {
        return $c2d5e99352f8b30a$var$effect;
    },
    get raw () {
        return $c2d5e99352f8b30a$var$raw;
    },
    get transaction () {
        return $c2d5e99352f8b30a$var$transaction;
    },
    version: "3.17.6",
    flushAndStopDeferringMutations: $c2d5e99352f8b30a$var$flushAndStopDeferringMutations,
    dontAutoEvaluateFunctions: $c2d5e99352f8b30a$var$dontAutoEvaluateFunctions,
    disableEffectScheduling: $c2d5e99352f8b30a$var$disableEffectScheduling,
    startObservingMutations: $c2d5e99352f8b30a$var$startObservingMutations,
    stopObservingMutations: $c2d5e99352f8b30a$var$stopObservingMutations,
    setReactivityEngine: $c2d5e99352f8b30a$var$setReactivityEngine,
    onAttributeRemoved: $c2d5e99352f8b30a$var$onAttributeRemoved,
    onAttributesAdded: $c2d5e99352f8b30a$var$onAttributesAdded,
    closestDataStack: $c2d5e99352f8b30a$var$closestDataStack,
    skipDuringClone: $c2d5e99352f8b30a$var$skipDuringClone,
    onlyDuringClone: $c2d5e99352f8b30a$var$onlyDuringClone,
    addRootSelector: $c2d5e99352f8b30a$var$addRootSelector,
    addInitSelector: $c2d5e99352f8b30a$var$addInitSelector,
    setErrorHandler: $c2d5e99352f8b30a$var$setErrorHandler,
    interceptClone: $c2d5e99352f8b30a$var$interceptClone,
    addScopeToNode: $c2d5e99352f8b30a$var$addScopeToNode,
    deferMutations: $c2d5e99352f8b30a$var$deferMutations,
    mapAttributes: $c2d5e99352f8b30a$var$mapAttributes,
    evaluateLater: $c2d5e99352f8b30a$var$evaluateLater,
    interceptInit: $c2d5e99352f8b30a$var$interceptInit,
    initInterceptors: $c2d5e99352f8b30a$var$initInterceptors,
    injectMagics: $c2d5e99352f8b30a$var$injectMagics,
    setEvaluator: $c2d5e99352f8b30a$var$setEvaluator,
    setRawEvaluator: $c2d5e99352f8b30a$var$setRawEvaluator,
    mergeProxies: $c2d5e99352f8b30a$var$mergeProxies,
    extractProp: $c2d5e99352f8b30a$var$extractProp,
    findClosest: $c2d5e99352f8b30a$var$findClosest,
    onElRemoved: $c2d5e99352f8b30a$var$onElRemoved,
    closestRoot: $c2d5e99352f8b30a$var$closestRoot,
    destroyTree: $c2d5e99352f8b30a$var$destroyTree,
    interceptor: $c2d5e99352f8b30a$var$interceptor,
    transition: // INTERNAL: not public API and is subject to change without major release.
    $c2d5e99352f8b30a$var$transition,
    setStyles: // INTERNAL
    $c2d5e99352f8b30a$var$setStyles,
    mutateDom: // INTERNAL
    $c2d5e99352f8b30a$var$mutateDom,
    deferInit: $c2d5e99352f8b30a$var$deferInit,
    directive: $c2d5e99352f8b30a$var$directive,
    entangle: $c2d5e99352f8b30a$var$entangle,
    throttle: $c2d5e99352f8b30a$var$throttle,
    debounce: $c2d5e99352f8b30a$var$debounce,
    evaluate: $c2d5e99352f8b30a$var$evaluate,
    evaluateRaw: $c2d5e99352f8b30a$var$evaluateRaw,
    initTree: $c2d5e99352f8b30a$var$initTree,
    nextTick: $c2d5e99352f8b30a$var$nextTick,
    prefixed: $c2d5e99352f8b30a$var$prefix,
    prefix: $c2d5e99352f8b30a$var$setPrefix,
    plugin: $c2d5e99352f8b30a$var$plugin,
    magic: $c2d5e99352f8b30a$var$magic,
    store: $c2d5e99352f8b30a$var$store,
    start: $c2d5e99352f8b30a$var$start,
    clone: $c2d5e99352f8b30a$var$clone,
    cloneNode: // INTERNAL
    $c2d5e99352f8b30a$var$cloneNode,
    // INTERNAL
    bound: $c2d5e99352f8b30a$var$getBinding,
    $data: $c2d5e99352f8b30a$var$scope,
    watch: $c2d5e99352f8b30a$var$watch,
    walk: $c2d5e99352f8b30a$var$walk,
    data: $c2d5e99352f8b30a$var$data,
    bind: $c2d5e99352f8b30a$var$bind2
};
var $c2d5e99352f8b30a$var$alpine_default = $c2d5e99352f8b30a$var$Alpine;
// node_modules/@vue/shared/dist/shared.esm-bundler.js
function $c2d5e99352f8b30a$var$makeMap(str) {
    const map = /* @__PURE__ */ Object.create(null);
    for (const key of str.split(","))map[key] = 1;
    return (val)=>val in map;
}
var $c2d5e99352f8b30a$var$EMPTY_OBJ = Object.freeze({});
var $c2d5e99352f8b30a$var$EMPTY_ARR = Object.freeze([]);
var $c2d5e99352f8b30a$var$extend = Object.assign;
var $c2d5e99352f8b30a$var$hasOwnProperty = Object.prototype.hasOwnProperty;
var $c2d5e99352f8b30a$var$hasOwn = (val, key)=>$c2d5e99352f8b30a$var$hasOwnProperty.call(val, key);
var $c2d5e99352f8b30a$var$isArray = Array.isArray;
var $c2d5e99352f8b30a$var$isMap = (val)=>$c2d5e99352f8b30a$var$toTypeString(val) === "[object Map]";
var $c2d5e99352f8b30a$var$isString = (val)=>typeof val === "string";
var $c2d5e99352f8b30a$var$isSymbol = (val)=>typeof val === "symbol";
var $c2d5e99352f8b30a$var$isObject = (val)=>val !== null && typeof val === "object";
var $c2d5e99352f8b30a$var$objectToString = Object.prototype.toString;
var $c2d5e99352f8b30a$var$toTypeString = (value)=>$c2d5e99352f8b30a$var$objectToString.call(value);
var $c2d5e99352f8b30a$var$toRawType = (value)=>{
    return $c2d5e99352f8b30a$var$toTypeString(value).slice(8, -1);
};
var $c2d5e99352f8b30a$var$isIntegerKey = (key)=>$c2d5e99352f8b30a$var$isString(key) && key !== "NaN" && key[0] !== "-" && "" + parseInt(key, 10) === key;
var $c2d5e99352f8b30a$var$cacheStringFunction = (fn)=>{
    const cache = /* @__PURE__ */ Object.create(null);
    return (str)=>{
        const hit = cache[str];
        return hit || (cache[str] = fn(str));
    };
};
var $c2d5e99352f8b30a$var$camelizeRE = /-\w/g;
var $c2d5e99352f8b30a$var$camelize = $c2d5e99352f8b30a$var$cacheStringFunction((str)=>{
    return str.replace($c2d5e99352f8b30a$var$camelizeRE, (c)=>c.slice(1).toUpperCase());
});
var $c2d5e99352f8b30a$var$hyphenateRE = /\B([A-Z])/g;
var $c2d5e99352f8b30a$var$hyphenate = $c2d5e99352f8b30a$var$cacheStringFunction((str)=>str.replace($c2d5e99352f8b30a$var$hyphenateRE, "-$1").toLowerCase());
var $c2d5e99352f8b30a$var$capitalize = $c2d5e99352f8b30a$var$cacheStringFunction((str)=>{
    return str.charAt(0).toUpperCase() + str.slice(1);
});
var $c2d5e99352f8b30a$var$toHandlerKey = $c2d5e99352f8b30a$var$cacheStringFunction((str)=>{
    const s = str ? `on${$c2d5e99352f8b30a$var$capitalize(str)}` : ``;
    return s;
});
var $c2d5e99352f8b30a$var$hasChanged = (value, oldValue)=>!Object.is(value, oldValue);
var $c2d5e99352f8b30a$var$specialBooleanAttrs = `itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly`;
var $c2d5e99352f8b30a$var$isBooleanAttr2 = /* @__PURE__ */ $c2d5e99352f8b30a$var$makeMap($c2d5e99352f8b30a$var$specialBooleanAttrs + `,async,autofocus,autoplay,controls,default,defer,disabled,inert,loop,open,required,reversed,scoped,seamless,checked,muted,multiple,selected`);
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
function $c2d5e99352f8b30a$var$warn2(msg, ...args) {
    console.warn(`[Vue warn] ${msg}`, ...args);
}
var $c2d5e99352f8b30a$var$activeEffectScope;
var $c2d5e99352f8b30a$var$activeSub;
var $c2d5e99352f8b30a$var$pausedQueueEffects = /* @__PURE__ */ new WeakSet();
var $c2d5e99352f8b30a$var$ReactiveEffect = class {
    constructor(fn){
        this.fn = fn;
        this.deps = void 0;
        this.depsTail = void 0;
        this.flags = 5;
        this.next = void 0;
        this.cleanup = void 0;
        this.scheduler = void 0;
        if ($c2d5e99352f8b30a$var$activeEffectScope) {
            if ($c2d5e99352f8b30a$var$activeEffectScope.active) $c2d5e99352f8b30a$var$activeEffectScope.effects.push(this);
            else this.flags &= -2;
        }
    }
    pause() {
        this.flags |= 64;
    }
    resume() {
        if (this.flags & 64) {
            this.flags &= -65;
            if ($c2d5e99352f8b30a$var$pausedQueueEffects.has(this)) {
                $c2d5e99352f8b30a$var$pausedQueueEffects.delete(this);
                this.trigger();
            }
        }
    }
    /**
   * @internal
   */ notify() {
        if (this.flags & 2 && !(this.flags & 32)) return;
        if (!(this.flags & 8)) $c2d5e99352f8b30a$var$batch(this);
    }
    run() {
        if (!(this.flags & 1)) return this.fn();
        this.flags |= 2;
        $c2d5e99352f8b30a$var$cleanupEffect(this);
        $c2d5e99352f8b30a$var$prepareDeps(this);
        const prevEffect = $c2d5e99352f8b30a$var$activeSub;
        const prevShouldTrack = $c2d5e99352f8b30a$var$shouldTrack;
        $c2d5e99352f8b30a$var$activeSub = this;
        $c2d5e99352f8b30a$var$shouldTrack = true;
        try {
            return this.fn();
        } finally{
            if ($c2d5e99352f8b30a$var$activeSub !== this) $c2d5e99352f8b30a$var$warn2("Active effect was not restored correctly - this is likely a Vue internal bug.");
            $c2d5e99352f8b30a$var$cleanupDeps(this);
            $c2d5e99352f8b30a$var$activeSub = prevEffect;
            $c2d5e99352f8b30a$var$shouldTrack = prevShouldTrack;
            this.flags &= -3;
        }
    }
    stop() {
        if (this.flags & 1) {
            for(let link = this.deps; link; link = link.nextDep)$c2d5e99352f8b30a$var$removeSub(link);
            this.deps = this.depsTail = void 0;
            $c2d5e99352f8b30a$var$cleanupEffect(this);
            this.onStop && this.onStop();
            this.flags &= -2;
        }
    }
    trigger() {
        if (this.flags & 64) $c2d5e99352f8b30a$var$pausedQueueEffects.add(this);
        else if (this.scheduler) this.scheduler();
        else this.runIfDirty();
    }
    /**
   * @internal
   */ runIfDirty() {
        if ($c2d5e99352f8b30a$var$isDirty(this)) this.run();
    }
    get dirty() {
        return $c2d5e99352f8b30a$var$isDirty(this);
    }
};
var $c2d5e99352f8b30a$var$batchDepth = 0;
var $c2d5e99352f8b30a$var$batchedSub;
var $c2d5e99352f8b30a$var$batchedComputed;
function $c2d5e99352f8b30a$var$batch(sub, isComputed = false) {
    sub.flags |= 8;
    if (isComputed) {
        sub.next = $c2d5e99352f8b30a$var$batchedComputed;
        $c2d5e99352f8b30a$var$batchedComputed = sub;
        return;
    }
    sub.next = $c2d5e99352f8b30a$var$batchedSub;
    $c2d5e99352f8b30a$var$batchedSub = sub;
}
function $c2d5e99352f8b30a$var$startBatch() {
    $c2d5e99352f8b30a$var$batchDepth++;
}
function $c2d5e99352f8b30a$var$endBatch() {
    if (--$c2d5e99352f8b30a$var$batchDepth > 0) return;
    if ($c2d5e99352f8b30a$var$batchedComputed) {
        let e = $c2d5e99352f8b30a$var$batchedComputed;
        $c2d5e99352f8b30a$var$batchedComputed = void 0;
        while(e){
            const next = e.next;
            e.next = void 0;
            e.flags &= -9;
            e = next;
        }
    }
    let error2;
    while($c2d5e99352f8b30a$var$batchedSub){
        let e = $c2d5e99352f8b30a$var$batchedSub;
        $c2d5e99352f8b30a$var$batchedSub = void 0;
        while(e){
            const next = e.next;
            e.next = void 0;
            e.flags &= -9;
            if (e.flags & 1) try {
                e.trigger();
            } catch (err) {
                if (!error2) error2 = err;
            }
            e = next;
        }
    }
    if (error2) throw error2;
}
function $c2d5e99352f8b30a$var$prepareDeps(sub) {
    for(let link = sub.deps; link; link = link.nextDep){
        link.version = -1;
        link.prevActiveLink = link.dep.activeLink;
        link.dep.activeLink = link;
    }
}
function $c2d5e99352f8b30a$var$cleanupDeps(sub) {
    let head;
    let tail = sub.depsTail;
    let link = tail;
    while(link){
        const prev = link.prevDep;
        if (link.version === -1) {
            if (link === tail) tail = prev;
            $c2d5e99352f8b30a$var$removeSub(link);
            $c2d5e99352f8b30a$var$removeDep(link);
        } else head = link;
        link.dep.activeLink = link.prevActiveLink;
        link.prevActiveLink = void 0;
        link = prev;
    }
    sub.deps = head;
    sub.depsTail = tail;
}
function $c2d5e99352f8b30a$var$isDirty(sub) {
    for(let link = sub.deps; link; link = link.nextDep){
        if (link.dep.version !== link.version || link.dep.computed && ($c2d5e99352f8b30a$var$refreshComputed(link.dep.computed) || link.dep.version !== link.version)) return true;
    }
    if (sub._dirty) return true;
    return false;
}
function $c2d5e99352f8b30a$var$refreshComputed(computed) {
    if (computed.flags & 4 && !(computed.flags & 16)) return;
    computed.flags &= -17;
    if (computed.globalVersion === $c2d5e99352f8b30a$var$globalVersion) return;
    computed.globalVersion = $c2d5e99352f8b30a$var$globalVersion;
    if (!computed.isSSR && computed.flags & 128 && (!computed.deps && !computed._dirty || !$c2d5e99352f8b30a$var$isDirty(computed))) return;
    computed.flags |= 2;
    const dep = computed.dep;
    const prevSub = $c2d5e99352f8b30a$var$activeSub;
    const prevShouldTrack = $c2d5e99352f8b30a$var$shouldTrack;
    $c2d5e99352f8b30a$var$activeSub = computed;
    $c2d5e99352f8b30a$var$shouldTrack = true;
    try {
        $c2d5e99352f8b30a$var$prepareDeps(computed);
        const value = computed.fn(computed._value);
        if (dep.version === 0 || $c2d5e99352f8b30a$var$hasChanged(value, computed._value)) {
            computed.flags |= 128;
            computed._value = value;
            dep.version++;
        }
    } catch (err) {
        dep.version++;
        throw err;
    } finally{
        $c2d5e99352f8b30a$var$activeSub = prevSub;
        $c2d5e99352f8b30a$var$shouldTrack = prevShouldTrack;
        $c2d5e99352f8b30a$var$cleanupDeps(computed);
        computed.flags &= -3;
    }
}
function $c2d5e99352f8b30a$var$removeSub(link, soft = false) {
    const { dep: dep, prevSub: prevSub, nextSub: nextSub } = link;
    if (prevSub) {
        prevSub.nextSub = nextSub;
        link.prevSub = void 0;
    }
    if (nextSub) {
        nextSub.prevSub = prevSub;
        link.nextSub = void 0;
    }
    if (dep.subsHead === link) dep.subsHead = nextSub;
    if (dep.subs === link) {
        dep.subs = prevSub;
        if (!prevSub && dep.computed) {
            dep.computed.flags &= -5;
            for(let l = dep.computed.deps; l; l = l.nextDep)$c2d5e99352f8b30a$var$removeSub(l, true);
        }
    }
    if (!soft && !--dep.sc && dep.map) dep.map.delete(dep.key);
}
function $c2d5e99352f8b30a$var$removeDep(link) {
    const { prevDep: prevDep, nextDep: nextDep } = link;
    if (prevDep) {
        prevDep.nextDep = nextDep;
        link.prevDep = void 0;
    }
    if (nextDep) {
        nextDep.prevDep = prevDep;
        link.nextDep = void 0;
    }
}
function $c2d5e99352f8b30a$var$effect2(fn, options) {
    if (fn.effect instanceof $c2d5e99352f8b30a$var$ReactiveEffect) fn = fn.effect.fn;
    const e = new $c2d5e99352f8b30a$var$ReactiveEffect(fn);
    if (options) $c2d5e99352f8b30a$var$extend(e, options);
    try {
        e.run();
    } catch (err) {
        e.stop();
        throw err;
    }
    const runner = e.run.bind(e);
    runner.effect = e;
    return runner;
}
function $c2d5e99352f8b30a$var$stop(runner) {
    runner.effect.stop();
}
var $c2d5e99352f8b30a$var$shouldTrack = true;
var $c2d5e99352f8b30a$var$trackStack = [];
function $c2d5e99352f8b30a$var$pauseTracking() {
    $c2d5e99352f8b30a$var$trackStack.push($c2d5e99352f8b30a$var$shouldTrack);
    $c2d5e99352f8b30a$var$shouldTrack = false;
}
function $c2d5e99352f8b30a$var$resetTracking() {
    const last = $c2d5e99352f8b30a$var$trackStack.pop();
    $c2d5e99352f8b30a$var$shouldTrack = last === void 0 ? true : last;
}
function $c2d5e99352f8b30a$var$cleanupEffect(e) {
    const { cleanup: cleanup } = e;
    e.cleanup = void 0;
    if (cleanup) {
        const prevSub = $c2d5e99352f8b30a$var$activeSub;
        $c2d5e99352f8b30a$var$activeSub = void 0;
        try {
            cleanup();
        } finally{
            $c2d5e99352f8b30a$var$activeSub = prevSub;
        }
    }
}
var $c2d5e99352f8b30a$var$globalVersion = 0;
var $c2d5e99352f8b30a$var$Link = class {
    constructor(sub, dep){
        this.sub = sub;
        this.dep = dep;
        this.version = dep.version;
        this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
    }
};
var $c2d5e99352f8b30a$var$Dep = class {
    // TODO isolatedDeclarations "__v_skip"
    constructor(computed){
        this.computed = computed;
        this.version = 0;
        this.activeLink = void 0;
        this.subs = void 0;
        this.map = void 0;
        this.key = void 0;
        this.sc = 0;
        this.__v_skip = true;
        this.subsHead = void 0;
    }
    track(debugInfo) {
        if (!$c2d5e99352f8b30a$var$activeSub || !$c2d5e99352f8b30a$var$shouldTrack || $c2d5e99352f8b30a$var$activeSub === this.computed) return;
        let link = this.activeLink;
        if (link === void 0 || link.sub !== $c2d5e99352f8b30a$var$activeSub) {
            link = this.activeLink = new $c2d5e99352f8b30a$var$Link($c2d5e99352f8b30a$var$activeSub, this);
            if (!$c2d5e99352f8b30a$var$activeSub.deps) $c2d5e99352f8b30a$var$activeSub.deps = $c2d5e99352f8b30a$var$activeSub.depsTail = link;
            else {
                link.prevDep = $c2d5e99352f8b30a$var$activeSub.depsTail;
                $c2d5e99352f8b30a$var$activeSub.depsTail.nextDep = link;
                $c2d5e99352f8b30a$var$activeSub.depsTail = link;
            }
            $c2d5e99352f8b30a$var$addSub(link);
        } else if (link.version === -1) {
            link.version = this.version;
            if (link.nextDep) {
                const next = link.nextDep;
                next.prevDep = link.prevDep;
                if (link.prevDep) link.prevDep.nextDep = next;
                link.prevDep = $c2d5e99352f8b30a$var$activeSub.depsTail;
                link.nextDep = void 0;
                $c2d5e99352f8b30a$var$activeSub.depsTail.nextDep = link;
                $c2d5e99352f8b30a$var$activeSub.depsTail = link;
                if ($c2d5e99352f8b30a$var$activeSub.deps === link) $c2d5e99352f8b30a$var$activeSub.deps = next;
            }
        }
        if ($c2d5e99352f8b30a$var$activeSub.onTrack) $c2d5e99352f8b30a$var$activeSub.onTrack($c2d5e99352f8b30a$var$extend({
            effect: $c2d5e99352f8b30a$var$activeSub
        }, debugInfo));
        return link;
    }
    trigger(debugInfo) {
        this.version++;
        $c2d5e99352f8b30a$var$globalVersion++;
        this.notify(debugInfo);
    }
    notify(debugInfo) {
        $c2d5e99352f8b30a$var$startBatch();
        try {
            for(let head = this.subsHead; head; head = head.nextSub)if (head.sub.onTrigger && !(head.sub.flags & 8)) head.sub.onTrigger($c2d5e99352f8b30a$var$extend({
                effect: head.sub
            }, debugInfo));
            for(let link = this.subs; link; link = link.prevSub)if (link.sub.notify()) link.sub.dep.notify();
        } finally{
            $c2d5e99352f8b30a$var$endBatch();
        }
    }
};
function $c2d5e99352f8b30a$var$addSub(link) {
    link.dep.sc++;
    if (link.sub.flags & 4) {
        const computed = link.dep.computed;
        if (computed && !link.dep.subs) {
            computed.flags |= 20;
            for(let l = computed.deps; l; l = l.nextDep)$c2d5e99352f8b30a$var$addSub(l);
        }
        const currentTail = link.dep.subs;
        if (currentTail !== link) {
            link.prevSub = currentTail;
            if (currentTail) currentTail.nextSub = link;
        }
        if (link.dep.subsHead === void 0) link.dep.subsHead = link;
        link.dep.subs = link;
    }
}
var $c2d5e99352f8b30a$var$targetMap = /* @__PURE__ */ new WeakMap();
var $c2d5e99352f8b30a$var$ITERATE_KEY = /* @__PURE__ */ Symbol("Object iterate");
var $c2d5e99352f8b30a$var$MAP_KEY_ITERATE_KEY = /* @__PURE__ */ Symbol("Map keys iterate");
var $c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY = /* @__PURE__ */ Symbol("Array iterate");
function $c2d5e99352f8b30a$var$track(target, type, key) {
    if ($c2d5e99352f8b30a$var$shouldTrack && $c2d5e99352f8b30a$var$activeSub) {
        let depsMap = $c2d5e99352f8b30a$var$targetMap.get(target);
        if (!depsMap) $c2d5e99352f8b30a$var$targetMap.set(target, depsMap = /* @__PURE__ */ new Map());
        let dep = depsMap.get(key);
        if (!dep) {
            depsMap.set(key, dep = new $c2d5e99352f8b30a$var$Dep());
            dep.map = depsMap;
            dep.key = key;
        }
        dep.track({
            target: target,
            type: type,
            key: key
        });
    }
}
function $c2d5e99352f8b30a$var$trigger(target, type, key, newValue, oldValue, oldTarget) {
    const depsMap = $c2d5e99352f8b30a$var$targetMap.get(target);
    if (!depsMap) {
        $c2d5e99352f8b30a$var$globalVersion++;
        return;
    }
    const run = (dep)=>{
        if (dep) dep.trigger({
            target: target,
            type: type,
            key: key,
            newValue: newValue,
            oldValue: oldValue,
            oldTarget: oldTarget
        });
    };
    $c2d5e99352f8b30a$var$startBatch();
    if (type === "clear") depsMap.forEach(run);
    else {
        const targetIsArray = $c2d5e99352f8b30a$var$isArray(target);
        const isArrayIndex = targetIsArray && $c2d5e99352f8b30a$var$isIntegerKey(key);
        if (targetIsArray && key === "length") {
            const newLength = Number(newValue);
            depsMap.forEach((dep, key2)=>{
                if (key2 === "length" || key2 === $c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY || !$c2d5e99352f8b30a$var$isSymbol(key2) && key2 >= newLength) run(dep);
            });
        } else {
            if (key !== void 0 || depsMap.has(void 0)) run(depsMap.get(key));
            if (isArrayIndex) run(depsMap.get($c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY));
            switch(type){
                case "add":
                    if (!targetIsArray) {
                        run(depsMap.get($c2d5e99352f8b30a$var$ITERATE_KEY));
                        if ($c2d5e99352f8b30a$var$isMap(target)) run(depsMap.get($c2d5e99352f8b30a$var$MAP_KEY_ITERATE_KEY));
                    } else if (isArrayIndex) run(depsMap.get("length"));
                    break;
                case "delete":
                    if (!targetIsArray) {
                        run(depsMap.get($c2d5e99352f8b30a$var$ITERATE_KEY));
                        if ($c2d5e99352f8b30a$var$isMap(target)) run(depsMap.get($c2d5e99352f8b30a$var$MAP_KEY_ITERATE_KEY));
                    }
                    break;
                case "set":
                    if ($c2d5e99352f8b30a$var$isMap(target)) run(depsMap.get($c2d5e99352f8b30a$var$ITERATE_KEY));
                    break;
            }
        }
    }
    $c2d5e99352f8b30a$var$endBatch();
}
function $c2d5e99352f8b30a$var$reactiveReadArray(array) {
    const raw2 = $c2d5e99352f8b30a$var$toRaw(array);
    if (raw2 === array) return raw2;
    $c2d5e99352f8b30a$var$track(raw2, "iterate", $c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY);
    return $c2d5e99352f8b30a$var$isShallow(array) ? raw2 : raw2.map($c2d5e99352f8b30a$var$toReactive);
}
function $c2d5e99352f8b30a$var$shallowReadArray(arr) {
    $c2d5e99352f8b30a$var$track(arr = $c2d5e99352f8b30a$var$toRaw(arr), "iterate", $c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY);
    return arr;
}
function $c2d5e99352f8b30a$var$toWrapped(target, item) {
    if ($c2d5e99352f8b30a$var$isReadonly(target)) return $c2d5e99352f8b30a$var$isReactive2(target) ? $c2d5e99352f8b30a$var$toReadonly($c2d5e99352f8b30a$var$toReactive(item)) : $c2d5e99352f8b30a$var$toReadonly(item);
    return $c2d5e99352f8b30a$var$toReactive(item);
}
var $c2d5e99352f8b30a$var$arrayInstrumentations = {
    __proto__: null,
    [Symbol.iterator] () {
        return $c2d5e99352f8b30a$var$iterator(this, Symbol.iterator, (item)=>$c2d5e99352f8b30a$var$toWrapped(this, item));
    },
    concat (...args) {
        return $c2d5e99352f8b30a$var$reactiveReadArray(this).concat(...args.map((x)=>$c2d5e99352f8b30a$var$isArray(x) ? $c2d5e99352f8b30a$var$reactiveReadArray(x) : x));
    },
    entries () {
        return $c2d5e99352f8b30a$var$iterator(this, "entries", (value)=>{
            value[1] = $c2d5e99352f8b30a$var$toWrapped(this, value[1]);
            return value;
        });
    },
    every (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "every", fn, thisArg, void 0, arguments);
    },
    filter (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "filter", fn, thisArg, (v)=>v.map((item)=>$c2d5e99352f8b30a$var$toWrapped(this, item)), arguments);
    },
    find (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "find", fn, thisArg, (item)=>$c2d5e99352f8b30a$var$toWrapped(this, item), arguments);
    },
    findIndex (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "findIndex", fn, thisArg, void 0, arguments);
    },
    findLast (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "findLast", fn, thisArg, (item)=>$c2d5e99352f8b30a$var$toWrapped(this, item), arguments);
    },
    findLastIndex (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "findLastIndex", fn, thisArg, void 0, arguments);
    },
    // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
    forEach (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "forEach", fn, thisArg, void 0, arguments);
    },
    includes (...args) {
        return $c2d5e99352f8b30a$var$searchProxy(this, "includes", args);
    },
    indexOf (...args) {
        return $c2d5e99352f8b30a$var$searchProxy(this, "indexOf", args);
    },
    join (separator) {
        return $c2d5e99352f8b30a$var$reactiveReadArray(this).join(separator);
    },
    // keys() iterator only reads `length`, no optimization required
    lastIndexOf (...args) {
        return $c2d5e99352f8b30a$var$searchProxy(this, "lastIndexOf", args);
    },
    map (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "map", fn, thisArg, void 0, arguments);
    },
    pop () {
        return $c2d5e99352f8b30a$var$noTracking(this, "pop");
    },
    push (...args) {
        return $c2d5e99352f8b30a$var$noTracking(this, "push", args);
    },
    reduce (fn, ...args) {
        return $c2d5e99352f8b30a$var$reduce(this, "reduce", fn, args);
    },
    reduceRight (fn, ...args) {
        return $c2d5e99352f8b30a$var$reduce(this, "reduceRight", fn, args);
    },
    shift () {
        return $c2d5e99352f8b30a$var$noTracking(this, "shift");
    },
    // slice could use ARRAY_ITERATE but also seems to beg for range tracking
    some (fn, thisArg) {
        return $c2d5e99352f8b30a$var$apply(this, "some", fn, thisArg, void 0, arguments);
    },
    splice (...args) {
        return $c2d5e99352f8b30a$var$noTracking(this, "splice", args);
    },
    toReversed () {
        return $c2d5e99352f8b30a$var$reactiveReadArray(this).toReversed();
    },
    toSorted (comparer) {
        return $c2d5e99352f8b30a$var$reactiveReadArray(this).toSorted(comparer);
    },
    toSpliced (...args) {
        return $c2d5e99352f8b30a$var$reactiveReadArray(this).toSpliced(...args);
    },
    unshift (...args) {
        return $c2d5e99352f8b30a$var$noTracking(this, "unshift", args);
    },
    values () {
        return $c2d5e99352f8b30a$var$iterator(this, "values", (item)=>$c2d5e99352f8b30a$var$toWrapped(this, item));
    }
};
function $c2d5e99352f8b30a$var$iterator(self2, method, wrapValue) {
    const arr = $c2d5e99352f8b30a$var$shallowReadArray(self2);
    const iter = arr[method]();
    if (arr !== self2 && !$c2d5e99352f8b30a$var$isShallow(self2)) {
        iter._next = iter.next;
        iter.next = ()=>{
            const result = iter._next();
            if (!result.done) result.value = wrapValue(result.value);
            return result;
        };
    }
    return iter;
}
var $c2d5e99352f8b30a$var$arrayProto = Array.prototype;
function $c2d5e99352f8b30a$var$apply(self2, method, fn, thisArg, wrappedRetFn, args) {
    const arr = $c2d5e99352f8b30a$var$shallowReadArray(self2);
    const needsWrap = arr !== self2 && !$c2d5e99352f8b30a$var$isShallow(self2);
    const methodFn = arr[method];
    if (methodFn !== $c2d5e99352f8b30a$var$arrayProto[method]) {
        const result2 = methodFn.apply(self2, args);
        return needsWrap ? $c2d5e99352f8b30a$var$toReactive(result2) : result2;
    }
    let wrappedFn = fn;
    if (arr !== self2) {
        if (needsWrap) wrappedFn = function(item, index) {
            return fn.call(this, $c2d5e99352f8b30a$var$toWrapped(self2, item), index, self2);
        };
        else if (fn.length > 2) wrappedFn = function(item, index) {
            return fn.call(this, item, index, self2);
        };
    }
    const result = methodFn.call(arr, wrappedFn, thisArg);
    return needsWrap && wrappedRetFn ? wrappedRetFn(result) : result;
}
function $c2d5e99352f8b30a$var$reduce(self2, method, fn, args) {
    const arr = $c2d5e99352f8b30a$var$shallowReadArray(self2);
    const needsWrap = arr !== self2 && !$c2d5e99352f8b30a$var$isShallow(self2);
    let wrappedFn = fn;
    let wrapInitialAccumulator = false;
    if (arr !== self2) {
        if (needsWrap) {
            wrapInitialAccumulator = args.length === 0;
            wrappedFn = function(acc, item, index) {
                if (wrapInitialAccumulator) {
                    wrapInitialAccumulator = false;
                    acc = $c2d5e99352f8b30a$var$toWrapped(self2, acc);
                }
                return fn.call(this, acc, $c2d5e99352f8b30a$var$toWrapped(self2, item), index, self2);
            };
        } else if (fn.length > 3) wrappedFn = function(acc, item, index) {
            return fn.call(this, acc, item, index, self2);
        };
    }
    const result = arr[method](wrappedFn, ...args);
    return wrapInitialAccumulator ? $c2d5e99352f8b30a$var$toWrapped(self2, result) : result;
}
function $c2d5e99352f8b30a$var$searchProxy(self2, method, args) {
    const arr = $c2d5e99352f8b30a$var$toRaw(self2);
    $c2d5e99352f8b30a$var$track(arr, "iterate", $c2d5e99352f8b30a$var$ARRAY_ITERATE_KEY);
    const res = arr[method](...args);
    if ((res === -1 || res === false) && $c2d5e99352f8b30a$var$isProxy(args[0])) {
        args[0] = $c2d5e99352f8b30a$var$toRaw(args[0]);
        return arr[method](...args);
    }
    return res;
}
function $c2d5e99352f8b30a$var$noTracking(self2, method, args = []) {
    $c2d5e99352f8b30a$var$pauseTracking();
    $c2d5e99352f8b30a$var$startBatch();
    const res = $c2d5e99352f8b30a$var$toRaw(self2)[method].apply(self2, args);
    $c2d5e99352f8b30a$var$endBatch();
    $c2d5e99352f8b30a$var$resetTracking();
    return res;
}
var $c2d5e99352f8b30a$var$isNonTrackableKeys = /* @__PURE__ */ $c2d5e99352f8b30a$var$makeMap(`__proto__,__v_isRef,__isVue`);
var $c2d5e99352f8b30a$var$builtInSymbols = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((key)=>key !== "arguments" && key !== "caller").map((key)=>Symbol[key]).filter($c2d5e99352f8b30a$var$isSymbol));
function $c2d5e99352f8b30a$var$hasOwnProperty2(key) {
    if (!$c2d5e99352f8b30a$var$isSymbol(key)) key = String(key);
    const obj = $c2d5e99352f8b30a$var$toRaw(this);
    $c2d5e99352f8b30a$var$track(obj, "has", key);
    return obj.hasOwnProperty(key);
}
var $c2d5e99352f8b30a$var$BaseReactiveHandler = class {
    constructor(_isReadonly = false, _isShallow = false){
        this._isReadonly = _isReadonly;
        this._isShallow = _isShallow;
    }
    get(target, key, receiver) {
        if (key === "__v_skip") return target["__v_skip"];
        const isReadonly2 = this._isReadonly, isShallow2 = this._isShallow;
        if (key === "__v_isReactive") return !isReadonly2;
        else if (key === "__v_isReadonly") return isReadonly2;
        else if (key === "__v_isShallow") return isShallow2;
        else if (key === "__v_raw") {
            if (receiver === (isReadonly2 ? isShallow2 ? $c2d5e99352f8b30a$var$shallowReadonlyMap : $c2d5e99352f8b30a$var$readonlyMap : isShallow2 ? $c2d5e99352f8b30a$var$shallowReactiveMap : $c2d5e99352f8b30a$var$reactiveMap).get(target) || // receiver is not the reactive proxy, but has the same prototype
            // this means the receiver is a user proxy of the reactive proxy
            Object.getPrototypeOf(target) === Object.getPrototypeOf(receiver)) return target;
            return;
        }
        const targetIsArray = $c2d5e99352f8b30a$var$isArray(target);
        if (!isReadonly2) {
            let fn;
            if (targetIsArray && (fn = $c2d5e99352f8b30a$var$arrayInstrumentations[key])) return fn;
            if (key === "hasOwnProperty") return $c2d5e99352f8b30a$var$hasOwnProperty2;
        }
        const res = Reflect.get(target, key, // if this is a proxy wrapping a ref, return methods using the raw ref
        // as receiver so that we don't have to call `toRaw` on the ref in all
        // its class methods
        $c2d5e99352f8b30a$var$isRef(target) ? target : receiver);
        if ($c2d5e99352f8b30a$var$isSymbol(key) ? $c2d5e99352f8b30a$var$builtInSymbols.has(key) : $c2d5e99352f8b30a$var$isNonTrackableKeys(key)) return res;
        if (!isReadonly2) $c2d5e99352f8b30a$var$track(target, "get", key);
        if (isShallow2) return res;
        if ($c2d5e99352f8b30a$var$isRef(res)) {
            const value = targetIsArray && $c2d5e99352f8b30a$var$isIntegerKey(key) ? res : res.value;
            return isReadonly2 && $c2d5e99352f8b30a$var$isObject(value) ? $c2d5e99352f8b30a$var$readonly(value) : value;
        }
        if ($c2d5e99352f8b30a$var$isObject(res)) return isReadonly2 ? $c2d5e99352f8b30a$var$readonly(res) : $c2d5e99352f8b30a$var$reactive2(res);
        return res;
    }
};
var $c2d5e99352f8b30a$var$MutableReactiveHandler = class extends $c2d5e99352f8b30a$var$BaseReactiveHandler {
    constructor(isShallow2 = false){
        super(false, isShallow2);
    }
    set(target, key, value, receiver) {
        let oldValue = target[key];
        const isArrayWithIntegerKey = $c2d5e99352f8b30a$var$isArray(target) && $c2d5e99352f8b30a$var$isIntegerKey(key);
        if (!this._isShallow) {
            const isOldValueReadonly = $c2d5e99352f8b30a$var$isReadonly(oldValue);
            if (!$c2d5e99352f8b30a$var$isShallow(value) && !$c2d5e99352f8b30a$var$isReadonly(value)) {
                oldValue = $c2d5e99352f8b30a$var$toRaw(oldValue);
                value = $c2d5e99352f8b30a$var$toRaw(value);
            }
            if (!isArrayWithIntegerKey && $c2d5e99352f8b30a$var$isRef(oldValue) && !$c2d5e99352f8b30a$var$isRef(value)) {
                if (isOldValueReadonly) {
                    $c2d5e99352f8b30a$var$warn2(`Set operation on key "${String(key)}" failed: target is readonly.`, target[key]);
                    return true;
                } else {
                    oldValue.value = value;
                    return true;
                }
            }
        }
        const hadKey = isArrayWithIntegerKey ? Number(key) < target.length : $c2d5e99352f8b30a$var$hasOwn(target, key);
        const result = Reflect.set(target, key, value, $c2d5e99352f8b30a$var$isRef(target) ? target : receiver);
        if (target === $c2d5e99352f8b30a$var$toRaw(receiver) && result) {
            if (!hadKey) $c2d5e99352f8b30a$var$trigger(target, "add", key, value);
            else if ($c2d5e99352f8b30a$var$hasChanged(value, oldValue)) $c2d5e99352f8b30a$var$trigger(target, "set", key, value, oldValue);
        }
        return result;
    }
    deleteProperty(target, key) {
        const hadKey = $c2d5e99352f8b30a$var$hasOwn(target, key);
        const oldValue = target[key];
        const result = Reflect.deleteProperty(target, key);
        if (result && hadKey) $c2d5e99352f8b30a$var$trigger(target, "delete", key, void 0, oldValue);
        return result;
    }
    has(target, key) {
        const result = Reflect.has(target, key);
        if (!$c2d5e99352f8b30a$var$isSymbol(key) || !$c2d5e99352f8b30a$var$builtInSymbols.has(key)) $c2d5e99352f8b30a$var$track(target, "has", key);
        return result;
    }
    ownKeys(target) {
        $c2d5e99352f8b30a$var$track(target, "iterate", $c2d5e99352f8b30a$var$isArray(target) ? "length" : $c2d5e99352f8b30a$var$ITERATE_KEY);
        return Reflect.ownKeys(target);
    }
};
var $c2d5e99352f8b30a$var$ReadonlyReactiveHandler = class extends $c2d5e99352f8b30a$var$BaseReactiveHandler {
    constructor(isShallow2 = false){
        super(true, isShallow2);
    }
    set(target, key) {
        $c2d5e99352f8b30a$var$warn2(`Set operation on key "${String(key)}" failed: target is readonly.`, target);
        return true;
    }
    deleteProperty(target, key) {
        $c2d5e99352f8b30a$var$warn2(`Delete operation on key "${String(key)}" failed: target is readonly.`, target);
        return true;
    }
};
var $c2d5e99352f8b30a$var$mutableHandlers = /* @__PURE__ */ new $c2d5e99352f8b30a$var$MutableReactiveHandler();
var $c2d5e99352f8b30a$var$readonlyHandlers = /* @__PURE__ */ new $c2d5e99352f8b30a$var$ReadonlyReactiveHandler();
var $c2d5e99352f8b30a$var$toShallow = (value)=>value;
var $c2d5e99352f8b30a$var$getProto = (v)=>Reflect.getPrototypeOf(v);
function $c2d5e99352f8b30a$var$createIterableMethod(method, isReadonly2, isShallow2) {
    return function(...args) {
        const target = this["__v_raw"];
        const rawTarget = $c2d5e99352f8b30a$var$toRaw(target);
        const targetIsMap = $c2d5e99352f8b30a$var$isMap(rawTarget);
        const isPair = method === "entries" || method === Symbol.iterator && targetIsMap;
        const isKeyOnly = method === "keys" && targetIsMap;
        const innerIterator = target[method](...args);
        const wrap = isShallow2 ? $c2d5e99352f8b30a$var$toShallow : isReadonly2 ? $c2d5e99352f8b30a$var$toReadonly : $c2d5e99352f8b30a$var$toReactive;
        !isReadonly2 && $c2d5e99352f8b30a$var$track(rawTarget, "iterate", isKeyOnly ? $c2d5e99352f8b30a$var$MAP_KEY_ITERATE_KEY : $c2d5e99352f8b30a$var$ITERATE_KEY);
        return $c2d5e99352f8b30a$var$extend(// inheriting all iterator properties
        Object.create(innerIterator), {
            // iterator protocol
            next () {
                const { value: value, done: done } = innerIterator.next();
                return done ? {
                    value: value,
                    done: done
                } : {
                    value: isPair ? [
                        wrap(value[0]),
                        wrap(value[1])
                    ] : wrap(value),
                    done: done
                };
            }
        });
    };
}
function $c2d5e99352f8b30a$var$createReadonlyMethod(type) {
    return function(...args) {
        {
            const key = args[0] ? `on key "${args[0]}" ` : ``;
            $c2d5e99352f8b30a$var$warn2(`${$c2d5e99352f8b30a$var$capitalize(type)} operation ${key}failed: target is readonly.`, $c2d5e99352f8b30a$var$toRaw(this));
        }
        return type === "delete" ? false : type === "clear" ? void 0 : this;
    };
}
function $c2d5e99352f8b30a$var$createInstrumentations(readonly2, shallow) {
    const instrumentations = {
        get (key) {
            const target = this["__v_raw"];
            const rawTarget = $c2d5e99352f8b30a$var$toRaw(target);
            const rawKey = $c2d5e99352f8b30a$var$toRaw(key);
            if (!readonly2) {
                if ($c2d5e99352f8b30a$var$hasChanged(key, rawKey)) $c2d5e99352f8b30a$var$track(rawTarget, "get", key);
                $c2d5e99352f8b30a$var$track(rawTarget, "get", rawKey);
            }
            const { has: has } = $c2d5e99352f8b30a$var$getProto(rawTarget);
            const wrap = shallow ? $c2d5e99352f8b30a$var$toShallow : readonly2 ? $c2d5e99352f8b30a$var$toReadonly : $c2d5e99352f8b30a$var$toReactive;
            if (has.call(rawTarget, key)) return wrap(target.get(key));
            else if (has.call(rawTarget, rawKey)) return wrap(target.get(rawKey));
            else if (target !== rawTarget) target.get(key);
        },
        get size () {
            const target = this["__v_raw"];
            !readonly2 && $c2d5e99352f8b30a$var$track($c2d5e99352f8b30a$var$toRaw(target), "iterate", $c2d5e99352f8b30a$var$ITERATE_KEY);
            return target.size;
        },
        has (key) {
            const target = this["__v_raw"];
            const rawTarget = $c2d5e99352f8b30a$var$toRaw(target);
            const rawKey = $c2d5e99352f8b30a$var$toRaw(key);
            if (!readonly2) {
                if ($c2d5e99352f8b30a$var$hasChanged(key, rawKey)) $c2d5e99352f8b30a$var$track(rawTarget, "has", key);
                $c2d5e99352f8b30a$var$track(rawTarget, "has", rawKey);
            }
            return key === rawKey ? target.has(key) : target.has(key) || target.has(rawKey);
        },
        forEach (callback, thisArg) {
            const observed = this;
            const target = observed["__v_raw"];
            const rawTarget = $c2d5e99352f8b30a$var$toRaw(target);
            const wrap = shallow ? $c2d5e99352f8b30a$var$toShallow : readonly2 ? $c2d5e99352f8b30a$var$toReadonly : $c2d5e99352f8b30a$var$toReactive;
            !readonly2 && $c2d5e99352f8b30a$var$track(rawTarget, "iterate", $c2d5e99352f8b30a$var$ITERATE_KEY);
            return target.forEach((value, key)=>{
                return callback.call(thisArg, wrap(value), wrap(key), observed);
            });
        }
    };
    $c2d5e99352f8b30a$var$extend(instrumentations, readonly2 ? {
        add: $c2d5e99352f8b30a$var$createReadonlyMethod("add"),
        set: $c2d5e99352f8b30a$var$createReadonlyMethod("set"),
        delete: $c2d5e99352f8b30a$var$createReadonlyMethod("delete"),
        clear: $c2d5e99352f8b30a$var$createReadonlyMethod("clear")
    } : {
        add (value) {
            const target = $c2d5e99352f8b30a$var$toRaw(this);
            const proto = $c2d5e99352f8b30a$var$getProto(target);
            const rawValue = $c2d5e99352f8b30a$var$toRaw(value);
            const valueToAdd = !shallow && !$c2d5e99352f8b30a$var$isShallow(value) && !$c2d5e99352f8b30a$var$isReadonly(value) ? rawValue : value;
            const hadKey = proto.has.call(target, valueToAdd) || $c2d5e99352f8b30a$var$hasChanged(value, valueToAdd) && proto.has.call(target, value) || $c2d5e99352f8b30a$var$hasChanged(rawValue, valueToAdd) && proto.has.call(target, rawValue);
            if (!hadKey) {
                target.add(valueToAdd);
                $c2d5e99352f8b30a$var$trigger(target, "add", valueToAdd, valueToAdd);
            }
            return this;
        },
        set (key, value) {
            if (!shallow && !$c2d5e99352f8b30a$var$isShallow(value) && !$c2d5e99352f8b30a$var$isReadonly(value)) value = $c2d5e99352f8b30a$var$toRaw(value);
            const target = $c2d5e99352f8b30a$var$toRaw(this);
            const { has: has, get: get2 } = $c2d5e99352f8b30a$var$getProto(target);
            let hadKey = has.call(target, key);
            if (!hadKey) {
                key = $c2d5e99352f8b30a$var$toRaw(key);
                hadKey = has.call(target, key);
            } else $c2d5e99352f8b30a$var$checkIdentityKeys(target, has, key);
            const oldValue = get2.call(target, key);
            target.set(key, value);
            if (!hadKey) $c2d5e99352f8b30a$var$trigger(target, "add", key, value);
            else if ($c2d5e99352f8b30a$var$hasChanged(value, oldValue)) $c2d5e99352f8b30a$var$trigger(target, "set", key, value, oldValue);
            return this;
        },
        delete (key) {
            const target = $c2d5e99352f8b30a$var$toRaw(this);
            const { has: has, get: get2 } = $c2d5e99352f8b30a$var$getProto(target);
            let hadKey = has.call(target, key);
            if (!hadKey) {
                key = $c2d5e99352f8b30a$var$toRaw(key);
                hadKey = has.call(target, key);
            } else $c2d5e99352f8b30a$var$checkIdentityKeys(target, has, key);
            const oldValue = get2 ? get2.call(target, key) : void 0;
            const result = target.delete(key);
            if (hadKey) $c2d5e99352f8b30a$var$trigger(target, "delete", key, void 0, oldValue);
            return result;
        },
        clear () {
            const target = $c2d5e99352f8b30a$var$toRaw(this);
            const hadItems = target.size !== 0;
            const oldTarget = $c2d5e99352f8b30a$var$isMap(target) ? new Map(target) : new Set(target);
            const result = target.clear();
            if (hadItems) $c2d5e99352f8b30a$var$trigger(target, "clear", void 0, void 0, oldTarget);
            return result;
        }
    });
    const iteratorMethods = [
        "keys",
        "values",
        "entries",
        Symbol.iterator
    ];
    iteratorMethods.forEach((method)=>{
        instrumentations[method] = $c2d5e99352f8b30a$var$createIterableMethod(method, readonly2, shallow);
    });
    return instrumentations;
}
function $c2d5e99352f8b30a$var$createInstrumentationGetter(isReadonly2, shallow) {
    const instrumentations = $c2d5e99352f8b30a$var$createInstrumentations(isReadonly2, shallow);
    return (target, key, receiver)=>{
        if (key === "__v_isReactive") return !isReadonly2;
        else if (key === "__v_isReadonly") return isReadonly2;
        else if (key === "__v_raw") return target;
        return Reflect.get($c2d5e99352f8b30a$var$hasOwn(instrumentations, key) && key in target ? instrumentations : target, key, receiver);
    };
}
var $c2d5e99352f8b30a$var$mutableCollectionHandlers = {
    get: /* @__PURE__ */ $c2d5e99352f8b30a$var$createInstrumentationGetter(false, false)
};
var $c2d5e99352f8b30a$var$readonlyCollectionHandlers = {
    get: /* @__PURE__ */ $c2d5e99352f8b30a$var$createInstrumentationGetter(true, false)
};
function $c2d5e99352f8b30a$var$checkIdentityKeys(target, has, key) {
    const rawKey = $c2d5e99352f8b30a$var$toRaw(key);
    if (rawKey !== key && has.call(target, rawKey)) {
        const type = $c2d5e99352f8b30a$var$toRawType(target);
        $c2d5e99352f8b30a$var$warn2(`Reactive ${type} contains both the raw and reactive versions of the same object${type === `Map` ? ` as keys` : ``}, which can lead to inconsistencies. Avoid differentiating between the raw and reactive versions of an object and only use the reactive version if possible.`);
    }
}
var $c2d5e99352f8b30a$var$reactiveMap = /* @__PURE__ */ new WeakMap();
var $c2d5e99352f8b30a$var$shallowReactiveMap = /* @__PURE__ */ new WeakMap();
var $c2d5e99352f8b30a$var$readonlyMap = /* @__PURE__ */ new WeakMap();
var $c2d5e99352f8b30a$var$shallowReadonlyMap = /* @__PURE__ */ new WeakMap();
function $c2d5e99352f8b30a$var$targetTypeMap(rawType) {
    switch(rawType){
        case "Object":
        case "Array":
            return 1;
        case "Map":
        case "Set":
        case "WeakMap":
        case "WeakSet":
            return 2;
        default:
            return 0;
    }
}
function $c2d5e99352f8b30a$var$reactive2(target) {
    if (/* @__PURE__ */ $c2d5e99352f8b30a$var$isReadonly(target)) return target;
    return $c2d5e99352f8b30a$var$createReactiveObject(target, false, $c2d5e99352f8b30a$var$mutableHandlers, $c2d5e99352f8b30a$var$mutableCollectionHandlers, $c2d5e99352f8b30a$var$reactiveMap);
}
function $c2d5e99352f8b30a$var$readonly(target) {
    return $c2d5e99352f8b30a$var$createReactiveObject(target, true, $c2d5e99352f8b30a$var$readonlyHandlers, $c2d5e99352f8b30a$var$readonlyCollectionHandlers, $c2d5e99352f8b30a$var$readonlyMap);
}
function $c2d5e99352f8b30a$var$createReactiveObject(target, isReadonly2, baseHandlers, collectionHandlers, proxyMap) {
    if (!$c2d5e99352f8b30a$var$isObject(target)) {
        $c2d5e99352f8b30a$var$warn2(`value cannot be made ${isReadonly2 ? "readonly" : "reactive"}: ${String(target)}`);
        return target;
    }
    if (target["__v_raw"] && !(isReadonly2 && target["__v_isReactive"])) return target;
    if (target["__v_skip"] || !Object.isExtensible(target)) return target;
    const existingProxy = proxyMap.get(target);
    if (existingProxy) return existingProxy;
    const targetType = $c2d5e99352f8b30a$var$targetTypeMap($c2d5e99352f8b30a$var$toRawType(target));
    if (targetType === 0) return target;
    const proxy = new Proxy(target, targetType === 2 ? collectionHandlers : baseHandlers);
    proxyMap.set(target, proxy);
    return proxy;
}
function $c2d5e99352f8b30a$var$isReactive2(value) {
    if (/* @__PURE__ */ $c2d5e99352f8b30a$var$isReadonly(value)) return /* @__PURE__ */ $c2d5e99352f8b30a$var$isReactive2(value["__v_raw"]);
    return !!(value && value["__v_isReactive"]);
}
function $c2d5e99352f8b30a$var$isReadonly(value) {
    return !!(value && value["__v_isReadonly"]);
}
function $c2d5e99352f8b30a$var$isShallow(value) {
    return !!(value && value["__v_isShallow"]);
}
function $c2d5e99352f8b30a$var$isProxy(value) {
    return value ? !!value["__v_raw"] : false;
}
function $c2d5e99352f8b30a$var$toRaw(observed) {
    const raw2 = observed && observed["__v_raw"];
    return raw2 ? /* @__PURE__ */ $c2d5e99352f8b30a$var$toRaw(raw2) : observed;
}
var $c2d5e99352f8b30a$var$toReactive = (value)=>$c2d5e99352f8b30a$var$isObject(value) ? /* @__PURE__ */ $c2d5e99352f8b30a$var$reactive2(value) : value;
var $c2d5e99352f8b30a$var$toReadonly = (value)=>$c2d5e99352f8b30a$var$isObject(value) ? /* @__PURE__ */ $c2d5e99352f8b30a$var$readonly(value) : value;
function $c2d5e99352f8b30a$var$isRef(r) {
    return r ? r["__v_isRef"] === true : false;
}
// packages/alpinejs/src/magics/$nextTick.js
$c2d5e99352f8b30a$var$magic("nextTick", ()=>$c2d5e99352f8b30a$var$nextTick);
// packages/alpinejs/src/magics/$dispatch.js
$c2d5e99352f8b30a$var$magic("dispatch", (el)=>$c2d5e99352f8b30a$var$dispatch.bind($c2d5e99352f8b30a$var$dispatch, el));
// packages/alpinejs/src/magics/$watch.js
$c2d5e99352f8b30a$var$magic("watch", (el, { evaluateLater: evaluateLater2, cleanup: cleanup })=>(key, callback)=>{
        let evaluate2 = evaluateLater2(key);
        let getter = ()=>{
            let value;
            evaluate2((i)=>value = i);
            return value;
        };
        let unwatch = $c2d5e99352f8b30a$var$watch(getter, callback);
        cleanup(unwatch);
    });
// packages/alpinejs/src/magics/$store.js
$c2d5e99352f8b30a$var$magic("store", $c2d5e99352f8b30a$var$getStores);
// packages/alpinejs/src/magics/$data.js
$c2d5e99352f8b30a$var$magic("data", (el)=>$c2d5e99352f8b30a$var$scope(el));
// packages/alpinejs/src/magics/$root.js
$c2d5e99352f8b30a$var$magic("root", (el)=>$c2d5e99352f8b30a$var$closestRoot(el));
// packages/alpinejs/src/magics/$refs.js
$c2d5e99352f8b30a$var$magic("refs", (el)=>{
    if (el._x_refs_proxy) return el._x_refs_proxy;
    el._x_refs_proxy = $c2d5e99352f8b30a$var$mergeProxies($c2d5e99352f8b30a$var$getArrayOfRefObject(el));
    return el._x_refs_proxy;
});
function $c2d5e99352f8b30a$var$getArrayOfRefObject(el) {
    let refObjects = [];
    $c2d5e99352f8b30a$var$findClosest(el, (i)=>{
        if (i._x_refs) refObjects.push(i._x_refs);
    });
    return refObjects;
}
// packages/alpinejs/src/ids.js
var $c2d5e99352f8b30a$var$globalIdMemo = {};
function $c2d5e99352f8b30a$var$findAndIncrementId(name) {
    if (!$c2d5e99352f8b30a$var$globalIdMemo[name]) $c2d5e99352f8b30a$var$globalIdMemo[name] = 0;
    return ++$c2d5e99352f8b30a$var$globalIdMemo[name];
}
function $c2d5e99352f8b30a$var$closestIdRoot(el, name) {
    return $c2d5e99352f8b30a$var$findClosest(el, (element)=>{
        if (element._x_ids && element._x_ids[name]) return true;
    });
}
function $c2d5e99352f8b30a$var$setIdRoot(el, name) {
    if (!el._x_ids) el._x_ids = {};
    if (!el._x_ids[name]) el._x_ids[name] = $c2d5e99352f8b30a$var$findAndIncrementId(name);
}
// packages/alpinejs/src/magics/$id.js
$c2d5e99352f8b30a$var$magic("id", (el, { cleanup: cleanup })=>(name, key = null)=>{
        let cacheKey = `${name}${key ? `-${key}` : ""}`;
        return $c2d5e99352f8b30a$var$cacheIdByNameOnElement(el, cacheKey, cleanup, ()=>{
            let root = $c2d5e99352f8b30a$var$closestIdRoot(el, name);
            let id = root ? root._x_ids[name] : $c2d5e99352f8b30a$var$findAndIncrementId(name);
            return key ? `${name}-${id}-${key}` : `${name}-${id}`;
        });
    });
$c2d5e99352f8b30a$var$interceptClone((from, to)=>{
    if (from._x_id) to._x_id = from._x_id;
});
function $c2d5e99352f8b30a$var$cacheIdByNameOnElement(el, cacheKey, cleanup, callback) {
    if (!el._x_id) el._x_id = {};
    if (el._x_id[cacheKey]) return el._x_id[cacheKey];
    let output = callback();
    el._x_id[cacheKey] = output;
    cleanup(()=>{
        delete el._x_id[cacheKey];
    });
    return output;
}
// packages/alpinejs/src/magics/$el.js
$c2d5e99352f8b30a$var$magic("el", (el)=>el);
// packages/alpinejs/src/magics/index.js
$c2d5e99352f8b30a$var$warnMissingPluginMagic("Focus", "focus", "focus");
$c2d5e99352f8b30a$var$warnMissingPluginMagic("Persist", "persist", "persist");
function $c2d5e99352f8b30a$var$warnMissingPluginMagic(name, magicName, slug) {
    $c2d5e99352f8b30a$var$magic(magicName, (el)=>$c2d5e99352f8b30a$var$warn(`You can't use [$${magicName}] without first installing the "${name}" plugin here: https://alpinejs.dev/plugins/${slug}`, el));
}
// packages/alpinejs/src/directives/x-modelable.js
$c2d5e99352f8b30a$var$directive("modelable", (el, { expression: expression }, { effect: effect3, evaluateLater: evaluateLater2, cleanup: cleanup })=>{
    let func = evaluateLater2(expression);
    let innerGet = ()=>{
        let result;
        func((i)=>result = i);
        return result;
    };
    let evaluateInnerSet = evaluateLater2(`${expression} = __placeholder`);
    let innerSet = (val)=>evaluateInnerSet(()=>{}, {
            scope: {
                "__placeholder": val
            }
        });
    let initialValue = innerGet();
    innerSet(initialValue);
    queueMicrotask(()=>{
        if (!el._x_model) return;
        el._x_removeModelListeners["default"]();
        let outerGet = el._x_model.get;
        let outerSet = el._x_model.setWithModifiers;
        let releaseEntanglement = $c2d5e99352f8b30a$var$entangle({
            get () {
                return outerGet();
            },
            set (value) {
                outerSet(value);
            }
        }, {
            get () {
                return innerGet();
            },
            set (value) {
                innerSet(value);
            }
        });
        cleanup(releaseEntanglement);
    });
});
// packages/alpinejs/src/directives/x-teleport.js
$c2d5e99352f8b30a$var$directive("teleport", (el, { modifiers: modifiers, expression: expression }, { cleanup: cleanup })=>{
    if (el.tagName.toLowerCase() !== "template") $c2d5e99352f8b30a$var$warn("x-teleport can only be used on a <template> tag", el);
    let target = $c2d5e99352f8b30a$var$getTarget(expression);
    let clone2 = el.content.cloneNode(true).firstElementChild;
    el._x_teleport = clone2;
    clone2._x_teleportBack = el;
    el.setAttribute("data-teleport-template", true);
    clone2.setAttribute("data-teleport-target", true);
    if (el._x_forwardEvents) el._x_forwardEvents.forEach((eventName)=>{
        clone2.addEventListener(eventName, (e)=>{
            e.stopPropagation();
            el.dispatchEvent(new e.constructor(e.type, e));
        });
    });
    $c2d5e99352f8b30a$var$addScopeToNode(clone2, {}, el);
    let placeInDom = (clone3, target2, modifiers2)=>{
        if (modifiers2.includes("prepend")) target2.parentNode.insertBefore(clone3, target2);
        else if (modifiers2.includes("append")) target2.parentNode.insertBefore(clone3, target2.nextSibling);
        else target2.appendChild(clone3);
    };
    $c2d5e99352f8b30a$var$mutateDom(()=>{
        $c2d5e99352f8b30a$var$skipDuringClone(()=>{
            placeInDom(clone2, target, modifiers);
            $c2d5e99352f8b30a$var$initTree(clone2);
        })();
    });
    el._x_teleportPutBack = ()=>{
        let target2 = $c2d5e99352f8b30a$var$getTarget(expression);
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            placeInDom(el._x_teleport, target2, modifiers);
        });
    };
    cleanup(()=>$c2d5e99352f8b30a$var$mutateDom(()=>{
            clone2.remove();
            $c2d5e99352f8b30a$var$destroyTree(clone2);
        }));
});
var $c2d5e99352f8b30a$var$teleportContainerDuringClone = document.createElement("div");
function $c2d5e99352f8b30a$var$getTarget(expression) {
    let target = $c2d5e99352f8b30a$var$skipDuringClone(()=>{
        return document.querySelector(expression);
    }, ()=>{
        return $c2d5e99352f8b30a$var$teleportContainerDuringClone;
    })();
    if (!target) $c2d5e99352f8b30a$var$warn(`Cannot find x-teleport element for selector: "${expression}"`);
    return target;
}
// packages/alpinejs/src/directives/x-ignore.js
var $c2d5e99352f8b30a$var$handler = ()=>{};
$c2d5e99352f8b30a$var$handler.inline = (el, { modifiers: modifiers }, { cleanup: cleanup })=>{
    modifiers.includes("self") ? el._x_ignoreSelf = true : el._x_ignore = true;
    cleanup(()=>{
        modifiers.includes("self") ? delete el._x_ignoreSelf : delete el._x_ignore;
    });
};
$c2d5e99352f8b30a$var$directive("ignore", $c2d5e99352f8b30a$var$handler);
// packages/alpinejs/src/directives/x-effect.js
$c2d5e99352f8b30a$var$directive("effect", $c2d5e99352f8b30a$var$skipDuringClone((el, { expression: expression }, { effect: effect3 })=>{
    effect3($c2d5e99352f8b30a$var$evaluateLater(el, expression));
}));
// packages/alpinejs/src/utils/on.js
function $c2d5e99352f8b30a$var$on(el, event, modifiers, callback) {
    let listenerTarget = el;
    let handler4 = (e)=>callback(e);
    let options = {};
    let wrapHandler = (callback2, wrapper)=>(e)=>wrapper(callback2, e);
    if (modifiers.includes("dot")) event = $c2d5e99352f8b30a$var$dotSyntax(event);
    if (modifiers.includes("camel")) event = $c2d5e99352f8b30a$var$camelCase2(event);
    if (modifiers.includes("capture")) options.capture = true;
    if (modifiers.includes("window")) listenerTarget = window;
    if (modifiers.includes("document")) listenerTarget = document;
    if (modifiers.includes("passive")) options.passive = modifiers[modifiers.indexOf("passive") + 1] !== "false";
    handler4 = $c2d5e99352f8b30a$var$addDebounceOrThrottle(modifiers, handler4);
    if (modifiers.includes("prevent")) handler4 = wrapHandler(handler4, (next, e)=>{
        e.preventDefault();
        next(e);
    });
    if (modifiers.includes("stop")) handler4 = wrapHandler(handler4, (next, e)=>{
        e.stopPropagation();
        next(e);
    });
    if (modifiers.includes("once")) handler4 = wrapHandler(handler4, (next, e)=>{
        next(e);
        listenerTarget.removeEventListener(event, handler4, options);
    });
    if (modifiers.includes("away") || modifiers.includes("outside")) {
        listenerTarget = document;
        handler4 = wrapHandler(handler4, (next, e)=>{
            if (el.contains(e.target)) return;
            if (e.target.isConnected === false) return;
            if (el.offsetWidth < 1 && el.offsetHeight < 1) return;
            if (el._x_isShown === false) return;
            next(e);
        });
    }
    if (modifiers.includes("self")) handler4 = wrapHandler(handler4, (next, e)=>{
        e.target === el && next(e);
    });
    if (event === "submit") handler4 = wrapHandler(handler4, (next, e)=>{
        if (e.target._x_pendingModelUpdates) e.target._x_pendingModelUpdates.forEach((fn)=>fn());
        next(e);
    });
    if ($c2d5e99352f8b30a$var$isKeyEvent(event) || $c2d5e99352f8b30a$var$isClickEvent(event)) handler4 = wrapHandler(handler4, (next, e)=>{
        if ($c2d5e99352f8b30a$var$isListeningForASpecificKeyThatHasntBeenPressed(e, modifiers)) return;
        next(e);
    });
    listenerTarget.addEventListener(event, handler4, options);
    return ()=>{
        listenerTarget.removeEventListener(event, handler4, options);
    };
}
function $c2d5e99352f8b30a$var$addDebounceOrThrottle(modifiers, handler4) {
    if (modifiers.includes("debounce")) {
        let nextModifier = modifiers[modifiers.indexOf("debounce") + 1] || "invalid-wait";
        let wait = $c2d5e99352f8b30a$var$isNumeric(nextModifier.split("ms")[0]) ? Number(nextModifier.split("ms")[0]) : 250;
        handler4 = $c2d5e99352f8b30a$var$debounce(handler4, wait);
    }
    if (modifiers.includes("throttle")) {
        let nextModifier = modifiers[modifiers.indexOf("throttle") + 1] || "invalid-wait";
        let wait = $c2d5e99352f8b30a$var$isNumeric(nextModifier.split("ms")[0]) ? Number(nextModifier.split("ms")[0]) : 250;
        handler4 = $c2d5e99352f8b30a$var$throttle(handler4, wait);
    }
    return handler4;
}
function $c2d5e99352f8b30a$var$dotSyntax(subject) {
    return subject.replace(/-/g, ".");
}
function $c2d5e99352f8b30a$var$camelCase2(subject) {
    return subject.toLowerCase().replace(/-(\w)/g, (match, char)=>char.toUpperCase());
}
function $c2d5e99352f8b30a$var$isNumeric(subject) {
    return !Array.isArray(subject) && !isNaN(subject);
}
function $c2d5e99352f8b30a$var$kebabCase2(subject) {
    if ([
        " ",
        "_"
    ].includes(subject)) return subject;
    return subject.replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[_\s]/, "-").toLowerCase();
}
function $c2d5e99352f8b30a$var$isKeyEvent(event) {
    return [
        "keydown",
        "keyup"
    ].includes(event);
}
function $c2d5e99352f8b30a$var$isClickEvent(event) {
    return [
        "contextmenu",
        "click",
        "mouse"
    ].some((i)=>event.includes(i));
}
var $c2d5e99352f8b30a$var$nonKeyModifiers = [
    // x-on's own modifiers:
    "window",
    "document",
    "prevent",
    "stop",
    "once",
    "capture",
    "self",
    "away",
    "outside",
    "passive",
    "dot",
    "camel",
    "preserve-scroll",
    // x-model's own modifiers:
    "blur",
    "change",
    "lazy",
    "number",
    "boolean",
    "trim",
    "fill",
    "unintrusive",
    "parent"
];
function $c2d5e99352f8b30a$var$isListeningForASpecificKeyThatHasntBeenPressed(e, modifiers) {
    let keyModifiers = modifiers.filter((modifier, index)=>{
        if (modifier === "false" && modifiers[index - 1] === "passive") return false;
        return !$c2d5e99352f8b30a$var$nonKeyModifiers.includes(modifier);
    });
    if (keyModifiers.includes("debounce")) {
        let debounceIndex = keyModifiers.indexOf("debounce");
        keyModifiers.splice(debounceIndex, $c2d5e99352f8b30a$var$isNumeric((keyModifiers[debounceIndex + 1] || "invalid-wait").split("ms")[0]) ? 2 : 1);
    }
    if (keyModifiers.includes("throttle")) {
        let debounceIndex = keyModifiers.indexOf("throttle");
        keyModifiers.splice(debounceIndex, $c2d5e99352f8b30a$var$isNumeric((keyModifiers[debounceIndex + 1] || "invalid-wait").split("ms")[0]) ? 2 : 1);
    }
    if (keyModifiers.length === 0) return false;
    if (keyModifiers.length === 1 && $c2d5e99352f8b30a$var$keyToModifiers(e.key).includes(keyModifiers[0])) return false;
    const systemKeyModifiers = [
        "ctrl",
        "shift",
        "alt",
        "meta",
        "cmd",
        "super"
    ];
    const selectedSystemKeyModifiers = systemKeyModifiers.filter((modifier)=>keyModifiers.includes(modifier));
    keyModifiers = keyModifiers.filter((i)=>!selectedSystemKeyModifiers.includes(i));
    if (selectedSystemKeyModifiers.length > 0) {
        const activelyPressedKeyModifiers = selectedSystemKeyModifiers.filter((modifier)=>{
            if (modifier === "cmd" || modifier === "super") modifier = "meta";
            return e[`${modifier}Key`];
        });
        if (activelyPressedKeyModifiers.length === selectedSystemKeyModifiers.length) {
            if ($c2d5e99352f8b30a$var$isClickEvent(e.type)) return false;
            if ($c2d5e99352f8b30a$var$keyToModifiers(e.key).includes(keyModifiers[0])) return false;
        }
    }
    return true;
}
function $c2d5e99352f8b30a$var$keyToModifiers(key) {
    if (!key) return [];
    key = $c2d5e99352f8b30a$var$kebabCase2(key);
    let modifierToKeyMap = {
        "ctrl": "control",
        "slash": "/",
        "space": " ",
        "spacebar": " ",
        "cmd": "meta",
        "esc": "escape",
        "up": "arrow-up",
        "down": "arrow-down",
        "left": "arrow-left",
        "right": "arrow-right",
        "period": ".",
        "comma": ",",
        "equal": "=",
        "minus": "-",
        "underscore": "_"
    };
    modifierToKeyMap[key] = key;
    return Object.keys(modifierToKeyMap).map((modifier)=>{
        if (modifierToKeyMap[modifier] === key) return modifier;
    }).filter((modifier)=>modifier);
}
// packages/alpinejs/src/directives/x-model.js
$c2d5e99352f8b30a$var$directive("model", (el, { modifiers: modifiers, expression: expression }, { effect: effect3, cleanup: cleanup })=>{
    let scopeTarget = el;
    if (modifiers.includes("parent")) scopeTarget = $c2d5e99352f8b30a$var$findClosest(el, (element)=>element !== el);
    let evaluateGet = $c2d5e99352f8b30a$var$evaluateLater(scopeTarget, expression);
    let evaluateSet;
    if (typeof expression === "string") evaluateSet = $c2d5e99352f8b30a$var$evaluateLater(scopeTarget, `${expression} = __placeholder`);
    else if (typeof expression === "function" && typeof expression() === "string") evaluateSet = $c2d5e99352f8b30a$var$evaluateLater(scopeTarget, `${expression()} = __placeholder`);
    else evaluateSet = ()=>{};
    let getValue = ()=>{
        let result;
        evaluateGet((value)=>result = value);
        return $c2d5e99352f8b30a$var$isGetterSetter(result) ? result.get() : result;
    };
    let setValue = (value)=>{
        let result;
        evaluateGet((value2)=>result = value2);
        if ($c2d5e99352f8b30a$var$isGetterSetter(result)) result.set(value);
        else evaluateSet(()=>{}, {
            scope: {
                "__placeholder": value
            }
        });
    };
    if (typeof expression === "string" && el.type === "radio") $c2d5e99352f8b30a$var$mutateDom(()=>{
        if (!el.hasAttribute("name")) el.setAttribute("name", expression);
    });
    let hasChangeModifier = modifiers.includes("change") || modifiers.includes("lazy");
    let hasBlurModifier = modifiers.includes("blur");
    let hasEnterModifier = modifiers.includes("enter");
    let hasExplicitEventModifiers = hasChangeModifier || hasBlurModifier || hasEnterModifier;
    let removeListener;
    if ($c2d5e99352f8b30a$var$isCloning) removeListener = ()=>{};
    else if (hasExplicitEventModifiers) {
        let listeners = [];
        let syncValue = (e)=>setValue($c2d5e99352f8b30a$var$getInputValue(el, modifiers, e, getValue()));
        if (hasChangeModifier) listeners.push($c2d5e99352f8b30a$var$on(el, "change", modifiers, syncValue));
        if (hasBlurModifier) {
            listeners.push($c2d5e99352f8b30a$var$on(el, "blur", modifiers, syncValue));
            if (el.form) {
                let form = el.form;
                let syncCallback = ()=>syncValue({
                        target: el
                    });
                if (!form._x_pendingModelUpdates) form._x_pendingModelUpdates = [];
                form._x_pendingModelUpdates.push(syncCallback);
                cleanup(()=>{
                    if (form._x_pendingModelUpdates) form._x_pendingModelUpdates.splice(form._x_pendingModelUpdates.indexOf(syncCallback), 1);
                });
            }
        }
        if (hasEnterModifier) listeners.push($c2d5e99352f8b30a$var$on(el, "keydown", modifiers, (e)=>{
            if (e.key === "Enter") syncValue(e);
        }));
        removeListener = ()=>listeners.forEach((remove2)=>remove2());
    } else {
        let event = el.tagName.toLowerCase() === "select" || [
            "checkbox",
            "radio"
        ].includes(el.type) ? "change" : "input";
        removeListener = $c2d5e99352f8b30a$var$on(el, event, modifiers, (e)=>{
            setValue($c2d5e99352f8b30a$var$getInputValue(el, modifiers, e, getValue()));
        });
    }
    if (modifiers.includes("fill")) {
        if ([
            void 0,
            null,
            ""
        ].includes(getValue()) || $c2d5e99352f8b30a$var$isCheckbox(el) && Array.isArray(getValue()) || el.tagName.toLowerCase() === "select" && el.multiple) setValue($c2d5e99352f8b30a$var$getInputValue(el, modifiers, {
            target: el
        }, getValue()));
    }
    if (!el._x_removeModelListeners) el._x_removeModelListeners = {};
    el._x_removeModelListeners["default"] = removeListener;
    cleanup(()=>el._x_removeModelListeners["default"]());
    if (el.form) {
        let removeResetListener = $c2d5e99352f8b30a$var$on(el.form, "reset", [], (e)=>{
            $c2d5e99352f8b30a$var$nextTick(()=>el._x_model && el._x_model.set($c2d5e99352f8b30a$var$getInputValue(el, modifiers, {
                    target: el
                }, getValue())));
        });
        cleanup(()=>removeResetListener());
    }
    el._x_model = {
        get () {
            return getValue();
        },
        set (value) {
            setValue(value);
        },
        setWithModifiers: $c2d5e99352f8b30a$var$addDebounceOrThrottle(modifiers, setValue)
    };
    el._x_forceModelUpdate = (value)=>{
        if (value === void 0 && typeof expression === "string" && expression.match(/\./)) value = "";
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            if ($c2d5e99352f8b30a$var$isCheckbox(el)) {
                if (Array.isArray(value)) el.checked = value.some((val)=>val == el.value);
                else el.checked = !!value;
            } else if ($c2d5e99352f8b30a$var$isRadio(el)) {
                if (typeof value === "boolean") el.checked = $c2d5e99352f8b30a$var$safeParseBoolean(el.value) === value;
                else el.checked = el.value == value;
            } else $c2d5e99352f8b30a$var$bind(el, "value", value);
        });
    };
    if (el.tagName === "SELECT") {
        let observer2 = new MutationObserver(()=>{
            el._x_forceModelUpdate(getValue());
        });
        observer2.observe(el, {
            childList: true
        });
        cleanup(()=>observer2.disconnect());
    }
    effect3(()=>{
        let value = getValue();
        if (modifiers.includes("unintrusive") && document.activeElement.isSameNode(el)) return;
        el._x_forceModelUpdate(value);
    });
});
function $c2d5e99352f8b30a$var$getInputValue(el, modifiers, event, currentValue) {
    return $c2d5e99352f8b30a$var$mutateDom(()=>{
        if (event instanceof CustomEvent && event.detail !== void 0) return event.detail !== null && event.detail !== void 0 ? event.detail : event.target.value;
        else if ($c2d5e99352f8b30a$var$isCheckbox(el)) {
            if (Array.isArray(currentValue)) {
                let newValue = null;
                if (modifiers.includes("number")) newValue = $c2d5e99352f8b30a$var$safeParseNumber(event.target.value);
                else if (modifiers.includes("boolean")) newValue = $c2d5e99352f8b30a$var$safeParseBoolean(event.target.value);
                else newValue = event.target.value;
                return event.target.checked ? currentValue.includes(newValue) ? currentValue : currentValue.concat([
                    newValue
                ]) : currentValue.filter((el2)=>!$c2d5e99352f8b30a$var$checkedAttrLooseCompare2(el2, newValue));
            } else return event.target.checked;
        } else if (el.tagName.toLowerCase() === "select" && el.multiple) {
            if (modifiers.includes("number")) return Array.from(event.target.selectedOptions).map((option)=>{
                let rawValue = option.value || option.text;
                return $c2d5e99352f8b30a$var$safeParseNumber(rawValue);
            });
            else if (modifiers.includes("boolean")) return Array.from(event.target.selectedOptions).map((option)=>{
                let rawValue = option.value || option.text;
                return $c2d5e99352f8b30a$var$safeParseBoolean(rawValue);
            });
            return Array.from(event.target.selectedOptions).map((option)=>{
                return option.value || option.text;
            });
        } else {
            let newValue;
            if ($c2d5e99352f8b30a$var$isRadio(el)) {
                if (event.target.checked) newValue = event.target.value;
                else newValue = currentValue;
            } else newValue = event.target.value;
            if (modifiers.includes("number")) return $c2d5e99352f8b30a$var$safeParseNumber(newValue);
            else if (modifiers.includes("boolean")) return $c2d5e99352f8b30a$var$safeParseBoolean(newValue);
            else if (modifiers.includes("trim")) return newValue.trim();
            else return newValue;
        }
    });
}
function $c2d5e99352f8b30a$var$safeParseNumber(rawValue) {
    let number = rawValue ? parseFloat(rawValue) : null;
    return $c2d5e99352f8b30a$var$isNumeric2(number) ? number : rawValue;
}
function $c2d5e99352f8b30a$var$checkedAttrLooseCompare2(valueA, valueB) {
    return valueA == valueB;
}
function $c2d5e99352f8b30a$var$isNumeric2(subject) {
    return !Array.isArray(subject) && !isNaN(subject);
}
function $c2d5e99352f8b30a$var$isGetterSetter(value) {
    return value !== null && typeof value === "object" && typeof value.get === "function" && typeof value.set === "function";
}
// packages/alpinejs/src/directives/x-cloak.js
$c2d5e99352f8b30a$var$directive("cloak", (el)=>{
    if ($c2d5e99352f8b30a$var$isCloning) return el.removeAttribute($c2d5e99352f8b30a$var$prefix("cloak"));
    queueMicrotask(()=>$c2d5e99352f8b30a$var$mutateDom(()=>el.removeAttribute($c2d5e99352f8b30a$var$prefix("cloak"))));
});
// packages/alpinejs/src/directives/x-init.js
$c2d5e99352f8b30a$var$addInitSelector(()=>`[${$c2d5e99352f8b30a$var$prefix("init")}]`);
$c2d5e99352f8b30a$var$directive("init", $c2d5e99352f8b30a$var$skipDuringClone((el, { expression: expression }, { evaluate: evaluate2 })=>{
    if (typeof expression === "string") return !!expression.trim() && evaluate2(expression, {}, false);
    return evaluate2(expression, {}, false);
}));
// packages/alpinejs/src/directives/x-text.js
$c2d5e99352f8b30a$var$directive("text", (el, { expression: expression }, { effect: effect3, evaluateLater: evaluateLater2 })=>{
    let evaluate2 = evaluateLater2(expression);
    effect3(()=>{
        evaluate2((value)=>{
            $c2d5e99352f8b30a$var$mutateDom(()=>{
                el.textContent = value;
            });
        });
    });
});
// packages/alpinejs/src/directives/x-html.js
$c2d5e99352f8b30a$var$directive("html", (el, { expression: expression }, { effect: effect3, evaluateLater: evaluateLater2 })=>{
    let evaluate2 = evaluateLater2(expression);
    effect3(()=>{
        evaluate2((value)=>{
            $c2d5e99352f8b30a$var$mutateDom(()=>{
                Array.from(el.children).forEach((child)=>$c2d5e99352f8b30a$var$destroyTree(child));
                el.innerHTML = value ?? "";
                el._x_ignoreSelf = true;
                $c2d5e99352f8b30a$var$initTree(el);
                delete el._x_ignoreSelf;
            });
        });
    }, {
        priority: "structural"
    });
});
// packages/alpinejs/src/directives/x-bind.js
$c2d5e99352f8b30a$var$mapAttributes($c2d5e99352f8b30a$var$startingWith(":", $c2d5e99352f8b30a$var$into($c2d5e99352f8b30a$var$prefix("bind:"))));
var $c2d5e99352f8b30a$var$handler2 = (el, { value: value, modifiers: modifiers, expression: expression, original: original }, { effect: effect3, cleanup: cleanup })=>{
    if (!value) {
        let bindingProviders = {};
        $c2d5e99352f8b30a$var$injectBindingProviders(bindingProviders);
        let getBindings = $c2d5e99352f8b30a$var$evaluateLater(el, expression);
        getBindings((bindings)=>{
            $c2d5e99352f8b30a$var$applyBindingsObject(el, bindings, original);
        }, {
            scope: bindingProviders
        });
        return;
    }
    if (value === "key") return $c2d5e99352f8b30a$var$storeKeyForXFor(el, expression);
    if (el._x_inlineBindings && el._x_inlineBindings[value] && el._x_inlineBindings[value].extract) return;
    let evaluate2 = $c2d5e99352f8b30a$var$evaluateLater(el, expression);
    effect3(()=>evaluate2((result)=>{
            if (result === void 0 && typeof expression === "string" && expression.match(/\./)) result = "";
            $c2d5e99352f8b30a$var$mutateDom(()=>$c2d5e99352f8b30a$var$bind(el, value, result, modifiers));
        }));
    cleanup(()=>{
        el._x_undoAddedClasses && el._x_undoAddedClasses();
        el._x_undoAddedStyles && el._x_undoAddedStyles();
    });
};
$c2d5e99352f8b30a$var$handler2.inline = (el, { value: value, modifiers: modifiers, expression: expression })=>{
    if (!value) return;
    if (!el._x_inlineBindings) el._x_inlineBindings = {};
    el._x_inlineBindings[value] = {
        expression: expression,
        extract: false
    };
};
$c2d5e99352f8b30a$var$directive("bind", $c2d5e99352f8b30a$var$handler2);
function $c2d5e99352f8b30a$var$storeKeyForXFor(el, expression) {
    el._x_keyExpression = expression;
}
// packages/alpinejs/src/directives/x-data.js
$c2d5e99352f8b30a$var$addRootSelector(()=>`[${$c2d5e99352f8b30a$var$prefix("data")}]`);
var $c2d5e99352f8b30a$var$dataForReconciliation = Symbol();
$c2d5e99352f8b30a$var$directive("data", (el, { expression: expression }, { cleanup: cleanup })=>{
    if ($c2d5e99352f8b30a$var$shouldSkipRegisteringDataDuringClone(el)) return;
    let dataToReconcile = el[$c2d5e99352f8b30a$var$dataForReconciliation];
    if (dataToReconcile?.expression === expression) return;
    expression = expression === "" ? "{}" : expression;
    let magicContext = {};
    $c2d5e99352f8b30a$var$injectMagics(magicContext, el);
    let dataProviderContext = {};
    $c2d5e99352f8b30a$var$injectDataProviders(dataProviderContext, magicContext);
    let data2 = $c2d5e99352f8b30a$var$evaluate(el, expression, {
        scope: dataProviderContext
    });
    if (data2 === void 0 || data2 === true) data2 = {};
    $c2d5e99352f8b30a$var$injectMagics(data2, el);
    let reactiveData;
    if (dataToReconcile?.reactiveData) {
        reactiveData = dataToReconcile.reactiveData;
        $c2d5e99352f8b30a$var$reconcileData(reactiveData, data2);
        let initialized = {
            expression: expression
        };
        el[$c2d5e99352f8b30a$var$dataForReconciliation] = initialized;
        queueMicrotask(()=>{
            if (el[$c2d5e99352f8b30a$var$dataForReconciliation] === initialized) delete el[$c2d5e99352f8b30a$var$dataForReconciliation];
        });
    } else reactiveData = $c2d5e99352f8b30a$var$reactive(data2);
    $c2d5e99352f8b30a$var$initInterceptors(reactiveData, cleanup);
    let undo = $c2d5e99352f8b30a$var$addScopeToNode(el, reactiveData);
    $c2d5e99352f8b30a$var$skipDuringClone(()=>{
        reactiveData["init"] && $c2d5e99352f8b30a$var$evaluate(el, reactiveData["init"]);
    })();
    cleanup(()=>{
        reactiveData["destroy"] && $c2d5e99352f8b30a$var$evaluate(el, reactiveData["destroy"]);
        undo();
        let removed = {
            reactiveData: reactiveData
        };
        el[$c2d5e99352f8b30a$var$dataForReconciliation] = removed;
        queueMicrotask(()=>{
            if (el[$c2d5e99352f8b30a$var$dataForReconciliation] === removed) delete el[$c2d5e99352f8b30a$var$dataForReconciliation];
        });
    });
});
function $c2d5e99352f8b30a$var$reconcileData(target, source) {
    Object.keys(source).forEach((key)=>{
        let descriptor = Object.getOwnPropertyDescriptor(source, key);
        let existingDescriptor = Object.getOwnPropertyDescriptor(target, key);
        if (descriptor.get || descriptor.set || existingDescriptor?.get || existingDescriptor?.set) {
            if (existingDescriptor) delete target[key];
            if (!existingDescriptor) target[key] = void 0;
            descriptor.get || descriptor.set ? Object.defineProperty(target, key, descriptor) : target[key] = source[key];
        } else target[key] = source[key];
    });
    Object.keys(target).filter((key)=>!Object.prototype.hasOwnProperty.call(source, key)).forEach((key)=>delete target[key]);
}
$c2d5e99352f8b30a$var$interceptClone((from, to)=>{
    if (from._x_dataStack) {
        to._x_dataStack = from._x_dataStack;
        to.setAttribute("data-has-alpine-state", true);
    }
});
function $c2d5e99352f8b30a$var$shouldSkipRegisteringDataDuringClone(el) {
    if (!$c2d5e99352f8b30a$var$isCloning) return false;
    if ($c2d5e99352f8b30a$var$isCloningLegacy) return true;
    return el.hasAttribute("data-has-alpine-state");
}
// packages/alpinejs/src/directives/x-show.js
$c2d5e99352f8b30a$var$directive("show", (el, { modifiers: modifiers, expression: expression }, { effect: effect3 })=>{
    let evaluate2 = $c2d5e99352f8b30a$var$evaluateLater(el, expression);
    if (!el._x_doHide) el._x_doHide = ()=>{
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            el.style.setProperty("display", "none", modifiers.includes("important") ? "important" : void 0);
        });
    };
    if (!el._x_doShow) el._x_doShow = ()=>{
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            if (el.style.length === 1 && el.style.display === "none") el.removeAttribute("style");
            else el.style.removeProperty("display");
        });
    };
    let hide = ()=>{
        el._x_doHide();
        el._x_isShown = false;
    };
    let show = ()=>{
        el._x_doShow();
        el._x_isShown = true;
    };
    let clickAwayCompatibleShow = ()=>setTimeout(show);
    let toggle = $c2d5e99352f8b30a$var$once((value)=>value ? show() : hide(), (value)=>{
        if (typeof el._x_toggleAndCascadeWithTransitions === "function") el._x_toggleAndCascadeWithTransitions(el, value, show, hide);
        else value ? clickAwayCompatibleShow() : hide();
    });
    let oldValue;
    let firstTime = true;
    effect3(()=>evaluate2((value)=>{
            if (!firstTime && value === oldValue) return;
            if (modifiers.includes("immediate")) value ? clickAwayCompatibleShow() : hide();
            toggle(value);
            oldValue = value;
            firstTime = false;
        }));
});
// packages/alpinejs/src/directives/x-for.js
$c2d5e99352f8b30a$var$directive("for", $c2d5e99352f8b30a$var$skipDuringClone((el, { expression: expression }, { effect: effect3, cleanup: cleanup })=>{
    let iteratorNames = $c2d5e99352f8b30a$var$parseForExpression(expression);
    let evaluateItems = $c2d5e99352f8b30a$var$evaluateLater(el, iteratorNames.items);
    let evaluateKey = $c2d5e99352f8b30a$var$evaluateLater(el, // the x-bind:key expression is stored for our use instead of evaluated.
    el._x_keyExpression || "index");
    el._x_lookup = /* @__PURE__ */ new Map();
    effect3(()=>$c2d5e99352f8b30a$var$loop(el, iteratorNames, evaluateItems, evaluateKey), {
        priority: "structural"
    });
    cleanup(()=>{
        el._x_lookup.forEach((el2)=>$c2d5e99352f8b30a$var$mutateDom(()=>{
                $c2d5e99352f8b30a$var$destroyTree(el2);
                el2.remove();
            }));
        delete el._x_lookup;
        delete el._x_lastRenderedEl;
    });
}));
function $c2d5e99352f8b30a$var$refreshScope(scope2) {
    return (newScope)=>{
        Object.entries(newScope).forEach(([key, value])=>{
            scope2[key] = value;
        });
    };
}
function $c2d5e99352f8b30a$var$loop(templateEl, iteratorNames, evaluateItems, evaluateKey) {
    evaluateItems((items)=>{
        if ($c2d5e99352f8b30a$var$isNumeric3(items)) items = Array.from({
            length: items
        }, (_, i)=>i + 1);
        if (items === void 0 || items === null) items = [];
        if (items instanceof Set) items = Array.from(items);
        if (items instanceof Map) items = Array.from(items);
        let oldLookup = templateEl._x_lookup;
        let lookup = /* @__PURE__ */ new Map();
        templateEl._x_lookup = lookup;
        let hasStringKeys = $c2d5e99352f8b30a$var$isObject2(items);
        let scopeEntries = Object.entries(items).map(([index, item])=>{
            if (!hasStringKeys) index = parseInt(index);
            let scope2 = $c2d5e99352f8b30a$var$getIterationScopeVariables(iteratorNames, item, index, items);
            let key;
            evaluateKey((innerKey)=>{
                if (typeof innerKey === "object") $c2d5e99352f8b30a$var$warn("x-for key cannot be an object, it must be a string or an integer", templateEl);
                if (oldLookup.has(innerKey)) {
                    lookup.set(innerKey, oldLookup.get(innerKey));
                    oldLookup.delete(innerKey);
                }
                key = innerKey;
            }, {
                scope: {
                    index: index,
                    ...scope2
                }
            });
            return [
                key,
                scope2
            ];
        });
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            oldLookup.forEach((el)=>{
                $c2d5e99352f8b30a$var$destroyTree(el);
                el.remove();
            });
            let added = /* @__PURE__ */ new Set();
            let prev = templateEl;
            scopeEntries.forEach(([key, scope2])=>{
                if (lookup.has(key)) {
                    let el = lookup.get(key);
                    el._x_refreshXForScope(scope2);
                    if (prev.nextElementSibling !== el) {
                        if (prev.nextElementSibling) el.replaceWith(prev.nextElementSibling);
                        prev.after(el);
                    }
                    prev = el;
                    if (el._x_currentIfEl) {
                        if (el.nextElementSibling !== el._x_currentIfEl) prev.after(el._x_currentIfEl);
                        prev = el._x_currentIfEl;
                    }
                    return;
                }
                if (templateEl.content.children.length > 1) $c2d5e99352f8b30a$var$warn("x-for templates require a single root element, additional elements will be ignored.", templateEl);
                let clone2 = document.importNode(templateEl.content, true).firstElementChild;
                let reactiveScope = $c2d5e99352f8b30a$var$reactive(scope2);
                $c2d5e99352f8b30a$var$addScopeToNode(clone2, reactiveScope, templateEl);
                clone2._x_refreshXForScope = $c2d5e99352f8b30a$var$refreshScope(reactiveScope);
                lookup.set(key, clone2);
                added.add(clone2);
                prev.after(clone2);
                prev = clone2;
            });
            added.forEach((clone2)=>$c2d5e99352f8b30a$var$initTree(clone2));
            if (prev !== templateEl) templateEl._x_lastRenderedEl = prev;
            else delete templateEl._x_lastRenderedEl;
        });
    });
}
function $c2d5e99352f8b30a$var$parseForExpression(expression) {
    let forIteratorRE = /,([^,\}\]]*)(?:,([^,\}\]]*))?$/;
    let stripParensRE = /^\s*\(|\)\s*$/g;
    let forAliasRE = /([\s\S]*?)\b(?:in|of)\b([\s\S]*)/;
    let inMatch = expression.match(forAliasRE);
    if (!inMatch) return;
    let res = {};
    res.items = inMatch[2].trim();
    let item = inMatch[1].replace(stripParensRE, "").trim();
    let iteratorMatch = item.match(forIteratorRE);
    if (iteratorMatch) {
        res.item = item.replace(forIteratorRE, "").trim();
        res.index = iteratorMatch[1].trim();
        if (iteratorMatch[2]) res.collection = iteratorMatch[2].trim();
    } else res.item = item;
    return res;
}
function $c2d5e99352f8b30a$var$getIterationScopeVariables(iteratorNames, item, index, items) {
    let scopeVariables = {};
    if (/^\[.*\]$/.test(iteratorNames.item) && Array.isArray(item)) {
        let names = iteratorNames.item.replace("[", "").replace("]", "").split(",").map((i)=>i.trim());
        names.forEach((name, i)=>{
            scopeVariables[name] = item[i];
        });
    } else if (/^\{.*\}$/.test(iteratorNames.item) && !Array.isArray(item) && typeof item === "object") {
        let names = iteratorNames.item.replace("{", "").replace("}", "").split(",").map((i)=>i.trim());
        names.forEach((name)=>{
            scopeVariables[name] = item[name];
        });
    } else scopeVariables[iteratorNames.item] = item;
    if (iteratorNames.index) scopeVariables[iteratorNames.index] = index;
    if (iteratorNames.collection) scopeVariables[iteratorNames.collection] = items;
    return scopeVariables;
}
function $c2d5e99352f8b30a$var$isNumeric3(subject) {
    return typeof subject !== "object" && !isNaN(subject);
}
function $c2d5e99352f8b30a$var$isObject2(subject) {
    return typeof subject === "object" && !Array.isArray(subject);
}
// packages/alpinejs/src/directives/x-ref.js
function $c2d5e99352f8b30a$var$handler3() {}
$c2d5e99352f8b30a$var$handler3.inline = (el, { expression: expression }, { cleanup: cleanup })=>{
    let root = $c2d5e99352f8b30a$var$closestRoot(el);
    if (!root) return;
    if (!root._x_refs) root._x_refs = {};
    root._x_refs[expression] = el;
    cleanup(()=>delete root._x_refs[expression]);
};
$c2d5e99352f8b30a$var$directive("ref", $c2d5e99352f8b30a$var$handler3);
// packages/alpinejs/src/directives/x-if.js
$c2d5e99352f8b30a$var$directive("if", $c2d5e99352f8b30a$var$skipDuringClone((el, { expression: expression }, { effect: effect3, cleanup: cleanup })=>{
    if (el.tagName.toLowerCase() !== "template") $c2d5e99352f8b30a$var$warn("x-if can only be used on a <template> tag", el);
    let evaluate2 = $c2d5e99352f8b30a$var$evaluateLater(el, expression);
    let show = ()=>{
        if (el._x_currentIfEl) return el._x_currentIfEl;
        let clone2 = el.content.cloneNode(true).firstElementChild;
        $c2d5e99352f8b30a$var$addScopeToNode(clone2, {}, el);
        $c2d5e99352f8b30a$var$mutateDom(()=>{
            el.after(clone2);
            $c2d5e99352f8b30a$var$initTree(clone2);
        });
        el._x_currentIfEl = clone2;
        el._x_lastRenderedEl = clone2;
        el._x_undoIf = ()=>{
            $c2d5e99352f8b30a$var$mutateDom(()=>{
                $c2d5e99352f8b30a$var$destroyTree(clone2);
                clone2.remove();
            });
            delete el._x_currentIfEl;
            delete el._x_lastRenderedEl;
        };
        return clone2;
    };
    let hide = ()=>{
        if (!el._x_undoIf) return;
        el._x_undoIf();
        delete el._x_undoIf;
    };
    effect3(()=>evaluate2((value)=>{
            value ? show() : hide();
        }), {
        priority: "structural"
    });
    cleanup(()=>el._x_undoIf && el._x_undoIf());
}));
// packages/alpinejs/src/directives/x-id.js
$c2d5e99352f8b30a$var$directive("id", (el, { expression: expression }, { evaluate: evaluate2 })=>{
    let names = evaluate2(expression);
    names.forEach((name)=>$c2d5e99352f8b30a$var$setIdRoot(el, name));
});
$c2d5e99352f8b30a$var$interceptClone((from, to)=>{
    if (from._x_ids) to._x_ids = from._x_ids;
});
// packages/alpinejs/src/directives/x-on.js
$c2d5e99352f8b30a$var$mapAttributes($c2d5e99352f8b30a$var$startingWith("@", $c2d5e99352f8b30a$var$into($c2d5e99352f8b30a$var$prefix("on:"))));
$c2d5e99352f8b30a$var$directive("on", $c2d5e99352f8b30a$var$skipDuringClone((el, { value: value, modifiers: modifiers, expression: expression }, { cleanup: cleanup })=>{
    let evaluate2 = expression ? $c2d5e99352f8b30a$var$evaluateLater(el, expression) : ()=>{};
    if (el.tagName.toLowerCase() === "template") {
        if (!el._x_forwardEvents) el._x_forwardEvents = [];
        if (!el._x_forwardEvents.includes(value)) el._x_forwardEvents.push(value);
    }
    let removeListener = $c2d5e99352f8b30a$var$on(el, value, modifiers, (e)=>{
        evaluate2(()=>{}, {
            scope: {
                "$event": e
            },
            params: [
                e
            ]
        });
    });
    cleanup(()=>removeListener());
}));
// packages/alpinejs/src/directives/index.js
$c2d5e99352f8b30a$var$warnMissingPluginDirective("Collapse", "collapse", "collapse");
$c2d5e99352f8b30a$var$warnMissingPluginDirective("Intersect", "intersect", "intersect");
$c2d5e99352f8b30a$var$warnMissingPluginDirective("Focus", "trap", "focus");
$c2d5e99352f8b30a$var$warnMissingPluginDirective("Mask", "mask", "mask");
function $c2d5e99352f8b30a$var$warnMissingPluginDirective(name, directiveName, slug) {
    $c2d5e99352f8b30a$var$directive(directiveName, (el)=>$c2d5e99352f8b30a$var$warn(`You can't use [x-${directiveName}] without first installing the "${name}" plugin here: https://alpinejs.dev/plugins/${slug}`, el));
}
// packages/alpinejs/src/index.js
$c2d5e99352f8b30a$var$alpine_default.setEvaluator($c2d5e99352f8b30a$var$normalEvaluator);
$c2d5e99352f8b30a$var$alpine_default.setRawEvaluator($c2d5e99352f8b30a$var$normalRawEvaluator);
$c2d5e99352f8b30a$var$alpine_default.setReactivityEngine({
    reactive: $c2d5e99352f8b30a$var$reactive2,
    // Since Vue 3.2, the scheduler is called with no arguments, so we wrap
    // the effect to hand Alpine's scheduler the runner it expects to queue.
    effect: (callback, options = {})=>{
        let runner;
        runner = $c2d5e99352f8b30a$var$effect2(callback, {
            scheduler: ()=>{
                if (!runner) return;
                options.scheduler ? options.scheduler(runner) : runner();
            }
        });
        return runner;
    },
    release: $c2d5e99352f8b30a$var$stop,
    raw: $c2d5e99352f8b30a$var$toRaw
});
var $c2d5e99352f8b30a$export$b7ee041e4ad2afec = $c2d5e99352f8b30a$var$alpine_default;
// packages/alpinejs/builds/module.js
var $c2d5e99352f8b30a$export$2e2bcd8739ae039 = $c2d5e99352f8b30a$export$b7ee041e4ad2afec;
 /*! Bundled license information:

@vue/shared/dist/shared.esm-bundler.js:
  (**
  * @vue/shared v3.5.41
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)

@vue/reactivity/dist/reactivity.esm-bundler.js:
  (**
  * @vue/reactivity v3.5.41
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)
*/ 

// packages/persist/src/index.js
function $6c92ef5ca6b885f0$export$9a6132153fba2e0(Alpine) {
    let persist = ()=>{
        let alias;
        let storage;
        try {
            storage = localStorage;
        } catch (e) {
            console.error(e);
            console.warn("Alpine: $persist is using temporary storage since localStorage is unavailable.");
            let dummy = /* @__PURE__ */ new Map();
            storage = {
                getItem: (key)=>dummy.has(key) ? dummy.get(key) : null,
                setItem: dummy.set.bind(dummy)
            };
        }
        return Alpine.interceptor((initialValue, getter, setter, path, key, cleanup = ()=>{})=>{
            let lookup = alias || `_x_${path}`;
            let initial = $6c92ef5ca6b885f0$var$storageHas(lookup, storage) ? $6c92ef5ca6b885f0$var$storageGet(lookup, storage) : initialValue;
            setter(initial);
            let effect = Alpine.effect(()=>{
                let value = getter();
                $6c92ef5ca6b885f0$var$storageSet(lookup, value, storage);
                setter(value);
            });
            cleanup(()=>Alpine.release(effect));
            return initial;
        }, (func)=>{
            func.as = (key)=>{
                alias = key;
                return func;
            }, func.using = (target)=>{
                storage = target;
                return func;
            };
        });
    };
    Object.defineProperty(Alpine, "$persist", {
        get: ()=>persist()
    });
    Alpine.magic("persist", persist);
    Alpine.persist = (key, { get: get, set: set }, storage = localStorage)=>{
        let initial = $6c92ef5ca6b885f0$var$storageHas(key, storage) ? $6c92ef5ca6b885f0$var$storageGet(key, storage) : get();
        set(initial);
        Alpine.effect(()=>{
            let value = get();
            $6c92ef5ca6b885f0$var$storageSet(key, value, storage);
            set(value);
        });
    };
}
function $6c92ef5ca6b885f0$var$storageHas(key, storage) {
    let value = storage.getItem(key);
    return value !== null && value !== void 0;
}
function $6c92ef5ca6b885f0$var$storageGet(key, storage) {
    let value = storage.getItem(key);
    if (value === void 0) return;
    return JSON.parse(value);
}
function $6c92ef5ca6b885f0$var$storageSet(key, value, storage) {
    if (value === void 0) {
        storage.removeItem?.(key);
        return;
    }
    storage.setItem(key, JSON.stringify(value));
}
// packages/persist/builds/module.js
var $6c92ef5ca6b885f0$export$2e2bcd8739ae039 = $6c92ef5ca6b885f0$export$9a6132153fba2e0;


// 全站状态和浏览器偏好只需 Alpine 核心与持久化插件。
window.Alpine = (0, $c2d5e99352f8b30a$export$2e2bcd8739ae039);
(0, $c2d5e99352f8b30a$export$2e2bcd8739ae039).plugin((0, $6c92ef5ca6b885f0$export$2e2bcd8739ae039));


/* eslint-disable promise/prefer-await-to-then */ const $6567248264325d6a$var$methodMap = [
    [
        'requestFullscreen',
        'exitFullscreen',
        'fullscreenElement',
        'fullscreenEnabled',
        'fullscreenchange',
        'fullscreenerror'
    ],
    // New WebKit
    [
        'webkitRequestFullscreen',
        'webkitExitFullscreen',
        'webkitFullscreenElement',
        'webkitFullscreenEnabled',
        'webkitfullscreenchange',
        'webkitfullscreenerror'
    ],
    // Old WebKit
    [
        'webkitRequestFullScreen',
        'webkitCancelFullScreen',
        'webkitCurrentFullScreenElement',
        'webkitCancelFullScreen',
        'webkitfullscreenchange',
        'webkitfullscreenerror'
    ],
    [
        'mozRequestFullScreen',
        'mozCancelFullScreen',
        'mozFullScreenElement',
        'mozFullScreenEnabled',
        'mozfullscreenchange',
        'mozfullscreenerror'
    ],
    [
        'msRequestFullscreen',
        'msExitFullscreen',
        'msFullscreenElement',
        'msFullscreenEnabled',
        'MSFullscreenChange',
        'MSFullscreenError'
    ]
];
const $6567248264325d6a$var$nativeAPI = (()=>{
    if (typeof document === 'undefined') return false;
    const unprefixedMethods = $6567248264325d6a$var$methodMap[0];
    const returnValue = {};
    for (const methodList of $6567248264325d6a$var$methodMap){
        const exitFullscreenMethod = methodList?.[1];
        if (exitFullscreenMethod in document) {
            for (const [index, method] of methodList.entries())returnValue[unprefixedMethods[index]] = method;
            return returnValue;
        }
    }
    return false;
})();
const $6567248264325d6a$var$eventNameMap = {
    change: $6567248264325d6a$var$nativeAPI.fullscreenchange,
    error: $6567248264325d6a$var$nativeAPI.fullscreenerror
};
// eslint-disable-next-line import/no-mutable-exports
let $6567248264325d6a$var$screenfull = {
    // eslint-disable-next-line default-param-last
    request (element = document.documentElement, options) {
        return new Promise((resolve, reject)=>{
            const onFullScreenEntered = ()=>{
                $6567248264325d6a$var$screenfull.off('change', onFullScreenEntered);
                resolve();
            };
            $6567248264325d6a$var$screenfull.on('change', onFullScreenEntered);
            const returnPromise = element[$6567248264325d6a$var$nativeAPI.requestFullscreen](options);
            if (returnPromise instanceof Promise) returnPromise.then(onFullScreenEntered).catch(reject);
        });
    },
    exit () {
        return new Promise((resolve, reject)=>{
            if (!$6567248264325d6a$var$screenfull.isFullscreen) {
                resolve();
                return;
            }
            const onFullScreenExit = ()=>{
                $6567248264325d6a$var$screenfull.off('change', onFullScreenExit);
                resolve();
            };
            $6567248264325d6a$var$screenfull.on('change', onFullScreenExit);
            const returnPromise = document[$6567248264325d6a$var$nativeAPI.exitFullscreen]();
            if (returnPromise instanceof Promise) returnPromise.then(onFullScreenExit).catch(reject);
        });
    },
    toggle (element, options) {
        return $6567248264325d6a$var$screenfull.isFullscreen ? $6567248264325d6a$var$screenfull.exit() : $6567248264325d6a$var$screenfull.request(element, options);
    },
    onchange (callback) {
        $6567248264325d6a$var$screenfull.on('change', callback);
    },
    onerror (callback) {
        $6567248264325d6a$var$screenfull.on('error', callback);
    },
    on (event, callback) {
        const eventName = $6567248264325d6a$var$eventNameMap[event];
        if (eventName) document.addEventListener(eventName, callback, false);
    },
    off (event, callback) {
        const eventName = $6567248264325d6a$var$eventNameMap[event];
        if (eventName) document.removeEventListener(eventName, callback, false);
    },
    raw: $6567248264325d6a$var$nativeAPI
};
Object.defineProperties($6567248264325d6a$var$screenfull, {
    isFullscreen: {
        get: ()=>Boolean(document[$6567248264325d6a$var$nativeAPI.fullscreenElement])
    },
    element: {
        enumerable: true,
        get: ()=>document[$6567248264325d6a$var$nativeAPI.fullscreenElement] ?? undefined
    },
    isEnabled: {
        enumerable: true,
        // Coerce to boolean in case of old WebKit.
        get: ()=>Boolean(document[$6567248264325d6a$var$nativeAPI.fullscreenEnabled])
    }
});
if (!$6567248264325d6a$var$nativeAPI) $6567248264325d6a$var$screenfull = {
    isEnabled: false
};
var $6567248264325d6a$export$2e2bcd8739ae039 = $6567248264325d6a$var$screenfull;


window.Screenfull = (0, $6567248264325d6a$export$2e2bcd8739ae039 // 将 screenfull 实例添加到窗口对象中。
);


// 此文件只实现模板实际使用的 drawer、modal 和 dropdown 数据属性交互。
// 调用点集中在 templ/common/header.templ、drawer.templ 与 qrcode.templ。
const $a5435e14f8a8ec49$var$backdropClassNames = [
    'bg-dark-backdrop/70',
    'fixed',
    'inset-0'
];
// data-* 布尔属性只接受字符串 true；未配置时沿用调用方给出的默认值。
function $a5435e14f8a8ec49$var$getBoolAttr(element, name, defaultValue) {
    const value = element.getAttribute(name);
    if (value === null) return defaultValue;
    return value === 'true';
}
// 将抽屉方向转换为固定边和显隐位移类，和模板初始的 translate-x-full 配合。
function $a5435e14f8a8ec49$var$getPlacementClasses(placement) {
    switch(placement){
        case 'right':
            return {
                active: [
                    'transform-none'
                ],
                inactive: [
                    'translate-x-full'
                ],
                base: [
                    'right-0',
                    'top-0'
                ]
            };
        case 'top':
            return {
                active: [
                    'transform-none'
                ],
                inactive: [
                    '-translate-y-full'
                ],
                base: [
                    'top-0',
                    'left-0',
                    'right-0'
                ]
            };
        case 'bottom':
            return {
                active: [
                    'transform-none'
                ],
                inactive: [
                    'translate-y-full'
                ],
                base: [
                    'bottom-0',
                    'left-0',
                    'right-0'
                ]
            };
        case 'left':
        default:
            return {
                active: [
                    'transform-none'
                ],
                inactive: [
                    '-translate-x-full'
                ],
                base: [
                    'left-0',
                    'top-0'
                ]
            };
    }
}
function $a5435e14f8a8ec49$var$addClasses(element, classes) {
    element.classList.add(...classes);
}
function $a5435e14f8a8ec49$var$removeClasses(element, classes) {
    element.classList.remove(...classes);
}
// 控制单个抽屉的位移、遮罩、页面滚动和无障碍属性。
function $a5435e14f8a8ec49$var$createDrawerController(drawer, options) {
    let visible = false;
    const placementClasses = $a5435e14f8a8ec49$var$getPlacementClasses(options.placement);
    $a5435e14f8a8ec49$var$addClasses(drawer, placementClasses.base);
    drawer.classList.add('transition-transform');
    drawer.setAttribute('aria-hidden', 'true');
    function removeBackdrop() {
        document.querySelector('[drawer-backdrop]')?.remove();
    }
    function createBackdrop() {
        if (!options.backdrop || visible) return;
        const backdrop = document.createElement('div');
        backdrop.setAttribute('drawer-backdrop', '');
        $a5435e14f8a8ec49$var$addClasses(backdrop, [
            ...$a5435e14f8a8ec49$var$backdropClassNames,
            'z-30'
        ]);
        backdrop.addEventListener('click', hide);
        document.body.append(backdrop);
    }
    // 打开/关闭抽屉时只切换既有 class 与 aria 属性，避免影响抽屉内部 Alpine 状态。
    function show() {
        $a5435e14f8a8ec49$var$removeClasses(drawer, placementClasses.inactive);
        $a5435e14f8a8ec49$var$addClasses(drawer, placementClasses.active);
        drawer.setAttribute('aria-modal', 'true');
        drawer.setAttribute('role', 'dialog');
        drawer.removeAttribute('aria-hidden');
        if (!options.bodyScrolling) document.body.classList.add('overflow-hidden');
        createBackdrop();
        visible = true;
        // 通知依赖可见状态的内容；二维码据此按需检查 URL，不监听每次翻页。
        drawer.dispatchEvent(new CustomEvent('comigo-drawer-shown', {
            bubbles: true
        }));
    }
    function hide() {
        $a5435e14f8a8ec49$var$removeClasses(drawer, placementClasses.active);
        $a5435e14f8a8ec49$var$addClasses(drawer, placementClasses.inactive);
        drawer.setAttribute('aria-hidden', 'true');
        drawer.removeAttribute('aria-modal');
        drawer.removeAttribute('role');
        if (!options.bodyScrolling) document.body.classList.remove('overflow-hidden');
        if (options.backdrop) removeBackdrop();
        visible = false;
    }
    function toggle() {
        if (visible) hide();
        else show();
    }
    return {
        hide: hide,
        show: show,
        toggle: toggle,
        isVisible: ()=>visible
    };
}
// 先由 data-drawer-target 建立控制器，再为 show/toggle/hide 触发器绑定点击行为。
function $a5435e14f8a8ec49$var$initDrawers() {
    const drawers = new Map();
    document.querySelectorAll('[data-drawer-target]').forEach((trigger)=>{
        const drawerId = trigger.getAttribute('data-drawer-target');
        const drawer = document.getElementById(drawerId);
        if (!drawer || drawers.has(drawerId)) return;
        drawers.set(drawerId, $a5435e14f8a8ec49$var$createDrawerController(drawer, {
            backdrop: $a5435e14f8a8ec49$var$getBoolAttr(trigger, 'data-drawer-backdrop', true),
            bodyScrolling: $a5435e14f8a8ec49$var$getBoolAttr(trigger, 'data-drawer-body-scrolling', false),
            placement: trigger.getAttribute('data-drawer-placement') || 'left'
        }));
    });
    document.querySelectorAll('[data-drawer-show]').forEach((trigger)=>{
        trigger.addEventListener('click', ()=>{
            drawers.get(trigger.getAttribute('data-drawer-show'))?.show();
        });
    });
    document.querySelectorAll('[data-drawer-toggle]').forEach((trigger)=>{
        trigger.addEventListener('click', ()=>{
            drawers.get(trigger.getAttribute('data-drawer-toggle'))?.toggle();
        });
    });
    document.querySelectorAll('[data-drawer-hide], [data-drawer-dismiss]').forEach((trigger)=>{
        trigger.addEventListener('click', ()=>{
            const drawerId = trigger.getAttribute('data-drawer-hide') || trigger.getAttribute('data-drawer-dismiss');
            drawers.get(drawerId)?.hide();
        });
    });
    document.addEventListener('keydown', (event)=>{
        if (event.key !== 'Escape' || document.querySelector('dialog:modal')) return;
        drawers.forEach((drawer)=>{
            if (drawer.isVisible()) drawer.hide();
        });
    });
}
// 二维码沿用模板触发器；焦点、Esc 和遮罩层由原生 dialog 管理。
function $a5435e14f8a8ec49$var$initModals() {
    document.querySelectorAll('[data-modal-toggle]').forEach((trigger)=>{
        const dialog = document.getElementById(trigger.dataset.modalToggle);
        trigger.addEventListener('click', ()=>{
            if (dialog.open) {
                dialog.close();
                return;
            }
            dialog.showModal();
            dialog.dispatchEvent(new CustomEvent('comigo-modal-shown', {
                bubbles: true
            }));
        });
    });
    // Safari 等缺少 closedby 时，只在按下与抬起都位于边界外时关闭，避免误关文字选择。
    if (!('closedBy' in HTMLDialogElement.prototype)) document.querySelectorAll('dialog[closedby="any"]').forEach((dialog)=>{
        const outside = (event)=>{
            const rect = dialog.getBoundingClientRect();
            return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (event)=>{
            pressedOutside = outside(event);
        });
        dialog.addEventListener('pointerup', (event)=>{
            if (pressedOutside && outside(event)) dialog.close();
            pressedOutside = false;
        });
    });
}
// 当前排序菜单固定显示在触发器下方并水平居中，同时限制在视口宽度内。
function $a5435e14f8a8ec49$var$positionDropdown(trigger, menu, offsetDistance) {
    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const centeredLeft = triggerRect.left + scrollX + triggerRect.width / 2 - menuRect.width / 2;
    const maxLeft = Math.max(0, viewportWidth - menuRect.width);
    const left = Math.max(0, Math.min(centeredLeft, maxLeft));
    const top = triggerRect.bottom + scrollY + offsetDistance;
    menu.style.position = 'absolute';
    menu.style.inset = '0px auto auto 0px';
    menu.style.margin = '0px';
    menu.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    menu.setAttribute('data-popper-placement', 'bottom');
}
// 排序菜单支持模板声明的 hover 或 click 触发，并在点击菜单外部时关闭。
function $a5435e14f8a8ec49$var$createDropdownController(trigger, menu, options) {
    let visible = false;
    let hideTimer = null;
    function clearHideTimer() {
        if (!hideTimer) return;
        window.clearTimeout(hideTimer);
        hideTimer = null;
    }
    function show() {
        clearHideTimer();
        menu.classList.remove('hidden');
        menu.classList.add('block');
        menu.removeAttribute('aria-hidden');
        $a5435e14f8a8ec49$var$positionDropdown(trigger, menu, options.offsetDistance);
        visible = true;
        document.body.addEventListener('click', handleOutsideClick, true);
    }
    function hide() {
        clearHideTimer();
        menu.classList.remove('block');
        menu.classList.add('hidden');
        menu.setAttribute('aria-hidden', 'true');
        visible = false;
        document.body.removeEventListener('click', handleOutsideClick, true);
    }
    function toggle() {
        if (visible) hide();
        else show();
    }
    function handleOutsideClick(event) {
        if (trigger.contains(event.target) || menu.contains(event.target)) return;
        hide();
    }
    function scheduleHide() {
        clearHideTimer();
        hideTimer = window.setTimeout(()=>{
            if (!menu.matches(':hover') && !trigger.matches(':hover')) hide();
        }, options.delay);
    }
    if (options.triggerType === 'hover') {
        trigger.addEventListener('mouseenter', ()=>{
            window.setTimeout(show, options.delay);
        });
        trigger.addEventListener('click', toggle);
        trigger.addEventListener('mouseleave', scheduleHide);
        menu.addEventListener('mouseenter', show);
        menu.addEventListener('mouseleave', scheduleHide);
    } else if (options.triggerType === 'click') trigger.addEventListener('click', toggle);
}
// 读取 header.templ 中的 data-dropdown-* 参数并初始化排序菜单。
function $a5435e14f8a8ec49$var$initDropdowns() {
    document.querySelectorAll('[data-dropdown-toggle]').forEach((trigger)=>{
        const dropdownId = trigger.getAttribute('data-dropdown-toggle');
        const menu = document.getElementById(dropdownId);
        if (!menu) return;
        $a5435e14f8a8ec49$var$createDropdownController(trigger, menu, {
            delay: Number.parseInt(trigger.getAttribute('data-dropdown-delay') || '300', 10),
            offsetDistance: Number.parseInt(trigger.getAttribute('data-dropdown-offset-distance') || '10', 10),
            triggerType: trigger.getAttribute('data-dropdown-trigger') || 'click'
        });
    });
}
function $a5435e14f8a8ec49$export$4a6bcc1fb47dea8() {
    $a5435e14f8a8ec49$var$initDrawers();
    $a5435e14f8a8ec49$var$initModals();
    $a5435e14f8a8ec49$var$initDropdowns();
}
// 主包脚本可能先于页面节点执行，等待 DOM 就绪后再扫描 data-* 属性。
document.addEventListener('DOMContentLoaded', $a5435e14f8a8ec49$export$4a6bcc1fb47dea8);


// 用Alpine Persist 注册全局变量
// https://alpinejs.dev/plugins/persist#using-alpine-persist-global
/**
 * 解析UserAgent获取浏览器信息
 * @returns {string} 浏览器名称
 */ function $700abaf03ac46714$var$getBrowserInfo() {
    const ua = navigator.userAgent;
    let browser = 'Unknown';
    if (ua.indexOf('Firefox') > -1) browser = 'Firefox';
    else if (ua.indexOf('Edg') > -1) browser = 'Edge';
    else if (ua.indexOf('Chrome') > -1) browser = 'Chrome';
    else if (ua.indexOf('Safari') > -1) browser = 'Safari';
    else if (ua.indexOf('Opera') > -1 || ua.indexOf('OPR') > -1) browser = 'Opera';
    else if (ua.indexOf('Trident') > -1 || ua.indexOf('MSIE') > -1) browser = 'IE';
    return browser;
}
/**
 * 解析UserAgent获取系统信息
 * @returns {string} 系统名称
 */ function $700abaf03ac46714$var$getSystemInfo() {
    const ua = navigator.userAgent;
    let os = 'Unknown';
    if (ua.indexOf('Win') > -1) os = 'Windows';
    else if (ua.indexOf('Mac') > -1) os = 'MacOS';
    else if (ua.indexOf('Linux') > -1) os = 'Linux';
    else if (ua.indexOf('Android') > -1) os = 'Android';
    else if (ua.indexOf('iOS') > -1 || ua.indexOf('iPhone') > -1 || ua.indexOf('iPad') > -1) os = 'iOS';
    return os;
}
/**
 * 生成随机字符串
 * @returns {string} 随机字符串
 */ function $700abaf03ac46714$var$generateRandomString() {
    return (Date.now() % 10000000).toString(36) + Math.random().toString(36).substring(2, 5);
}
// 浏览器 系统信息 随机字符串
const $700abaf03ac46714$var$browser = $700abaf03ac46714$var$getBrowserInfo();
const $700abaf03ac46714$var$system = $700abaf03ac46714$var$getSystemInfo();
const $700abaf03ac46714$var$randomString = $700abaf03ac46714$var$generateRandomString();
const $700abaf03ac46714$var$comigoPath = (path)=>window.ComiGoPath ? window.ComiGoPath(path) : path;
const $700abaf03ac46714$var$comigoRelativePath = (pathname)=>window.ComiGoRelativePath ? window.ComiGoRelativePath(pathname) : pathname || window.location.pathname || '/';
// random 是前端选择态，不直接作为 daisyUI 的 data-theme。
const $700abaf03ac46714$var$randomThemeName = 'random';
// 持久化值可能为空或历史异常值，统一转字符串避免 toString 抛错。
const $700abaf03ac46714$var$themeToString = (theme)=>theme === undefined || theme === null ? '' : theme.toString();
const $700abaf03ac46714$var$url = new URL(window.location.href);
const $700abaf03ac46714$var$currentRelativePath = $700abaf03ac46714$var$comigoRelativePath($700abaf03ac46714$var$url.pathname);
const $700abaf03ac46714$var$currentRemoteStore = $700abaf03ac46714$var$url.searchParams.get('remote_store') || '';
// 运行环境状态集中在这里计算，模板只读取 store，避免各处重复解析 URL。
const $700abaf03ac46714$var$wailsBook = window.ComiGoIsWails ? window.ComiGoIsWails() : $700abaf03ac46714$var$url.protocol === 'wails:';
const $700abaf03ac46714$var$serverReachable = $700abaf03ac46714$var$wailsBook || $700abaf03ac46714$var$url.protocol === 'http:' || $700abaf03ac46714$var$url.protocol === 'https:';
const $700abaf03ac46714$var$localBook = !$700abaf03ac46714$var$wailsBook && ($700abaf03ac46714$var$url.protocol === 'file:' || $700abaf03ac46714$var$url.protocol === 'content:');
const $700abaf03ac46714$var$staticHtmlBook = window.location.toString().endsWith('.html');
const $700abaf03ac46714$var$readerPage = window.ComiGoReaderMode || $700abaf03ac46714$var$currentRelativePath.includes('/reader');
const $700abaf03ac46714$var$onlineBook = !$700abaf03ac46714$var$readerPage && $700abaf03ac46714$var$serverReachable && !$700abaf03ac46714$var$staticHtmlBook;
// setURLQueryParam 给站内资源 URL 设置查询参数，返回仍可交给 ComiGoPath 处理的相对 URL。
function $700abaf03ac46714$var$setURLQueryParam(rawURL, key, value) {
    if (!rawURL || value === undefined || value === null || value === '') return rawURL;
    try {
        const url = new URL(rawURL, window.location.origin);
        url.searchParams.set(key, String(value));
        if (url.origin !== window.location.origin) return url.href;
        return `${$700abaf03ac46714$var$comigoRelativePath(url.pathname)}${url.search}${url.hash}`;
    } catch (error) {
        const separator = rawURL.includes('?') ? '&' : '?';
        return `${rawURL}${separator}${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    }
}
// 生成userID: 使用UserAgent的哈希值 + 随机字符串，确保唯一性且长度适中
const $700abaf03ac46714$var$initClientID = `Client_${$700abaf03ac46714$var$randomString}_${$700abaf03ac46714$var$system}_${$700abaf03ac46714$var$browser}`;
Alpine.store('global', {
    nowPageNum: 1,
    allPageNum: 1,
    // 在线书籍模式：可访问后端，且不是本地 reader 或静态 HTML。
    onlineBook: $700abaf03ac46714$var$onlineBook,
    // 本地便携模式：file:// 或 Android content:// 打开。
    localBook: $700abaf03ac46714$var$localBook,
    // 静态 HTML 导出模式：用于控制便携 HTML 标题等显示。
    staticHtmlBook: $700abaf03ac46714$var$staticHtmlBook,
    // 当前页面是否可访问 HTTP 后端能力，例如二维码和阅读历史。
    serverReachable: $700abaf03ac46714$var$serverReachable,
    // 抽屉与模态框共享二维码状态，避免同一 URL 被两个组件重复请求。
    qrcodeImageSrc: '',
    qrcodeTargetURL: window.location.toString(),
    qrcodeRequestingURL: '',
    // 只在二维码将要显示时调用；不要绑定翻页事件，生成二维码的接口成本较高。
    refreshQRCode (publicBaseURL) {
        if (!this.serverReachable) return;
        const targetURL = window.ComiGoShareURL ? window.ComiGoShareURL(window.location.toString(), publicBaseURL) : window.location.toString();
        // 已显示或正在获取当前 URL 时直接复用，避免重复请求。
        if (this.qrcodeTargetURL === targetURL && this.qrcodeImageSrc || this.qrcodeRequestingURL === targetURL) return;
        this.qrcodeRequestingURL = targetURL;
        const qrcodeSrc = window.location.origin + window.ComiGoPath('/api/qrcode.png') + '?base64=true&qrcode_str=' + encodeURIComponent(targetURL);
        return fetch(qrcodeSrc).then((response)=>{
            if (!response.ok) throw new Error(response.statusText);
            return response.text();
        }).then((data)=>{
            if (!data || this.qrcodeRequestingURL !== targetURL) return;
            // 成功后再同时替换图片与链接；失败时继续保留上一张可用二维码。
            this.qrcodeImageSrc = data;
            this.qrcodeTargetURL = targetURL;
        }).catch(()=>{}).finally(()=>{
            if (this.qrcodeRequestingURL === targetURL) this.qrcodeRequestingURL = '';
        });
    },
    // Wails 桌面壳使用自定义协议，但资源仍由内嵌服务处理。
    wailsBook: $700abaf03ac46714$var$wailsBook,
    // 播放器：音量（0~100）
    playerVolume: Alpine.$persist(100).as('global.playerVolume'),
    // 播放器：是否静音
    playerMuted: Alpine.$persist(false).as('global.playerMuted'),
    // 播放器：是否自动播放下一曲
    autoPlayNext: Alpine.$persist(true).as('global.autoPlayNext'),
    // 播放器：是否循环播放播放列表
    loopPlaylist: Alpine.$persist(true).as('global.loopPlaylist'),
    // 自动切边
    autoCrop: Alpine.$persist(false).as('global.autoCrop'),
    // 自动切边阈值,范围是0~100。多数情况下 1 就够了。
    autoCropNum: Alpine.$persist(1).as('global.autoCropNum'),
    // 是否压缩图片
    autoResize: Alpine.$persist(false).as('global.autoResize'),
    // 压缩图片限宽
    autoResizeWidth: Alpine.$persist(800).as('global.autoResizeWidth'),
    // 所有页面使用相同默认主题；已有本地设置始终优先。
    theme: Alpine.$persist('retro').as('global.theme'),
    // 随机模板实际解析出的主题，选择态依然保留为 random。
    randomResolvedTheme: Alpine.$persist('').as('global.randomResolvedTheme'),
    // custom 主题：组件颜色
    customBase100: Alpine.$persist('#dce6ff').as('global.customBase100'),
    // custom 主题：背景颜色
    customBase300: Alpine.$persist('#076c0a').as('global.customBase300'),
    // custom 主题：文字颜色
    customBaseContent: Alpine.$persist('#282425').as('global.customBaseContent'),
    // bgPattern 背景花纹
    bgPattern: Alpine.$persist('grid-line').as('global.bgPattern'),
    // 随机模板池：只包含内置非 custom 主题，不包含 random 本身。
    randomThemeList: [
        'light',
        'dark',
        'retro',
        'cupcake',
        'cyberpunk',
        'red-white-game',
        'dracula',
        'valentine',
        'cmyk',
        'halloween',
        'coffee',
        'winter',
        'nord'
    ],
    // 需要保留 bg-base-300 的主题名单（例如 custom 主题也要使用该背景层级）
    bgBase300ThemeList: [
        'light',
        'dark',
        'retro',
        'custom',
        'cupcake',
        'cyberpunk',
        'red-white-game',
        'nord'
    ],
    // 自带完整背景的主题会覆盖纯色/网格线花纹选择，相关控件需要隐藏。
    ownBackgroundThemeList: [
        'cupcake',
        'cyberpunk',
        'red-white-game',
        'dracula',
        'valentine',
        'cmyk',
        'halloween',
        'coffee',
        'winter',
        'nord'
    ],
    // 选择 random 时立即抽取一次实际主题，并保存结果供后续页面复用。
    setTheme (theme) {
        const currentTheme = this.theme === $700abaf03ac46714$var$randomThemeName ? $700abaf03ac46714$var$themeToString(this.randomResolvedTheme) : $700abaf03ac46714$var$themeToString(this.theme);
        this.theme = (theme || '').toString();
        if (this.theme === $700abaf03ac46714$var$randomThemeName) this.randomResolvedTheme = this.pickRandomTheme(currentTheme);
    },
    // 从随机池抽取主题，并排除当前实际主题，避免手动重新选择 random 时没有变化。
    pickRandomTheme (currentTheme = '') {
        const candidates = this.randomThemeList.filter((theme)=>theme !== currentTheme);
        const pool = candidates.length > 0 ? candidates : this.randomThemeList;
        return pool[Math.floor(Math.random() * pool.length)] || 'cmyk';
    },
    // 首次使用 random 时解析并持久化；刷新页面时直接复用已解析的主题。
    ensureRandomTheme () {
        const resolvedTheme = $700abaf03ac46714$var$themeToString(this.randomResolvedTheme);
        if (this.randomThemeList.includes(resolvedTheme)) return resolvedTheme;
        this.randomResolvedTheme = this.pickRandomTheme();
        return this.randomResolvedTheme;
    },
    // 返回真正写入 body[data-theme] 的主题；random 只保留为设置项选择值。
    getEffectiveTheme () {
        const selectedTheme = $700abaf03ac46714$var$themeToString(this.theme);
        if (selectedTheme !== $700abaf03ac46714$var$randomThemeName) return selectedTheme;
        return this.ensureRandomTheme();
    },
    canSelectBgPattern () {
        return !this.ownBackgroundThemeList.includes(this.getEffectiveTheme());
    },
    /**
     * 返回主区域背景类名：统一处理背景花纹和 bg-base-300 的组合逻辑
     * @returns {string} 例如 "grid-line bg-base-300" / "bg-base-300" / "grid-line" / ""
     */ getMainAreaBgClass () {
        const classes = [];
        if (this.canSelectBgPattern() && this.bgPattern !== 'none') classes.push(this.bgPattern);
        if (this.bgBase300ThemeList.includes(this.getEffectiveTheme())) classes.push('bg-base-300');
        return classes.join(' ');
    },
    // 是否禁止图片接口缓存；阅读页会把该状态转换为 no-cache 查询参数。
    noCache: Alpine.$persist(false).as('global.noCache'),
    // clientID 用于识别匿名用户与设备
    clientID: Alpine.$persist($700abaf03ac46714$var$initClientID).as('global.clientID'),
    // debugMode 是否开启调试模式
    debugMode: Alpine.$persist(true).as('global.debugMode'),
    // 是否通过 WebSocket 同步阅读页码
    syncPageByWS: Alpine.$persist(true).as('global.syncPageByWS'),
    // bookSortBy 书籍排序方式 以按照文件名、修改时间、文件大小排序（或反向排序）
    bookSortBy: Alpine.$persist('name').as('global.bookSortBy'),
    // pageSortBy 书页排序顺序 以按照文件名、修改时间、文件大小排序（或反向排序）
    pageSortBy: Alpine.$persist('name').as('global.pageSortBy'),
    language: Alpine.$persist('en').as('global.language'),
    //是否保存阅读进度（页数）到本地存储
    saveReadingProgress: Alpine.$persist(true).as('global.saveReadingProgress'),
    // 从本地存储加载页码并跳转
    loadPageNumFromLocalStorage (book_id, callbackFunction) {
        if (!this.saveReadingProgress) return;
        try {
            const key = `pageNum_${book_id}`;
            const savedPageNum = localStorage.getItem(key);
            if (savedPageNum !== null && !isNaN(parseInt(savedPageNum))) {
                const pageNum = parseInt(savedPageNum);
                // 确保页码在有效范围内
                if (pageNum > 0 && pageNum <= Alpine.store('global').allPageNum) {
                    console.log(`\u{52A0}\u{8F7D}\u{5230}\u{672C}\u{5730}\u{5B58}\u{50A8}\u{7684}\u{9875}\u{7801}: ${pageNum}`);
                    callbackFunction(); // 跳转函数,或发送书签更新信息
                }
            }
        } catch (e) {
            console.error("Error loading page number from localStorage:", e);
        }
    },
    // 保存当前页码到本地存储
    savePageNumToLocalStorage (book_id) {
        if (!this.saveReadingProgress) return;
        if (!book_id) {
            console.warn("savePageNumToLocalStorage: book_id is required");
            return;
        }
        try {
            const key = `pageNum_${book_id}`;
            const nowPageNum = Alpine.store('global').nowPageNum;
            localStorage.setItem(key, nowPageNum);
        } catch (e) {
            console.error("Error saving page number to localStorage:", e);
        }
    },
    // 当前阅读模式：scroll=卷轴阅读，flip=翻页阅读
    readMode: Alpine.$persist('scroll').as('global.readMode'),
    // 切换为卷轴阅读，并使用无限卷轴加载策略。
    infiniteScrollLoadAllPage () {
        Alpine.store('scroll').loadMode = 'infinite';
        this.readMode = "scroll";
        this.onChangeReadMode();
    },
    onChangeReadMode () {
        // 切换阅读模式时，如果在阅读，就修改URL路径 参考文献：https://developer.mozilla.org/zh-CN/docs/Web/API/URL
        const url = new URL(window.location.href);
        const pathname = $700abaf03ac46714$var$comigoRelativePath(url.pathname);
        // 分割路径为各层级关键词, filter(Boolean) 的作用是去除空字符串 如//aa/bb/ 会产生空字符串(虽然这里不会这么做)
        const pathSegments = pathname.split('/').filter(Boolean); // like ["scroll", "id3DcA1v9"]
        const book_id = pathSegments[pathSegments.length - 1];
        console.log(`\u{5207}\u{6362}\u{9605}\u{8BFB}\u{6A21}\u{5F0F}\u{5230}: ${this.readMode}, \u{5F53}\u{524D}\u{8DEF}\u{5F84}: ${pathname},${pathSegments}`);
        // 跳转到新的阅读模式URL
        if (pathSegments.includes("scroll") || pathSegments.includes("flip")) window.location.href = this.getReadURL(book_id, this.nowPageNum);
    },
    getReadURL (book_id, start_index, remote_store = '') {
        const url = new URL(window.location.href);
        const pageNum = Math.max(0, parseInt(start_index, 10) || 0);
        const remoteStore = remote_store || $700abaf03ac46714$var$currentRemoteStore;
        // 翻页阅读
        if (this.readMode === 'flip') {
            let new_url = new URL($700abaf03ac46714$var$comigoPath(`/flip/${book_id}`), url.origin);
            // 0 表示没有阅读记录；明确指定第一页时仍保留参数，确保第一页书签不会回退到本地进度。
            if (pageNum > 0) new_url.searchParams.set("page", pageNum.toString());
            if (remoteStore) new_url.searchParams.set("remote_store", remoteStore);
            return new_url.href;
        }
        // 卷轴阅读
        if (this.readMode === 'scroll') {
            let new_url = new URL($700abaf03ac46714$var$comigoPath(`/scroll/${book_id}`), url.origin);
            const scrollStore = Alpine.store('scroll');
            const loadMode = [
                'infinite',
                'lazy',
                'paged'
            ].includes(scrollStore.loadMode) ? scrollStore.loadMode : 'infinite';
            const pageLimit = Math.max(1, parseInt(scrollStore.pageLimit, 10) || 32);
            // page 始终表示精确书页；limit 只用于标识并计算分页加载块。
            if (pageNum > 0) new_url.searchParams.set("page", pageNum.toString());
            if (loadMode === 'paged') new_url.searchParams.set("limit", pageLimit.toString());
            if (remoteStore) new_url.searchParams.set("remote_store", remoteStore);
            return new_url.href;
        }
        return "";
    },
    // getCoverURL 统一生成封面 URL，所有调用方都显式传入展示尺寸，避免不同尺寸共用同一个后端缓存。
    getCoverURL (bookInfo, resizeHeight = 352) {
        const rawCoverURL = bookInfo?.cover?.url || (bookInfo?.id ? `/api/get-cover?id=${encodeURIComponent(bookInfo.id)}` : "");
        if (!rawCoverURL) return "";
        const isResizableCover = rawCoverURL.includes("/api/get-file") || rawCoverURL.includes("/api/get-cover");
        if (!isResizableCover) return $700abaf03ac46714$var$comigoPath(rawCoverURL);
        let coverURL = $700abaf03ac46714$var$setURLQueryParam(rawCoverURL, "resize_height", resizeHeight);
        coverURL = $700abaf03ac46714$var$setURLQueryParam(coverURL, "remote_store", bookInfo?.remote_store || $700abaf03ac46714$var$currentRemoteStore);
        return $700abaf03ac46714$var$comigoPath(coverURL);
    },
    // 竖屏模式
    isPortrait: false,
    // 横屏模式
    isLandscape: true,
    // 获取cookie里面存储的值
    getCookieValue (bookID, valueName) {
        let pgCookie = "";
        const paramName = bookID === "" ? `$${valueName}` : `${bookID}_${valueName}`;
        const cookiePrefix = `${paramName}=`;
        const cookies = document.cookie.split(";");
        for(let i = 0; i < cookies.length; i++){
            const cookie = cookies[i].trim();
            if (cookie.startsWith(cookiePrefix)) pgCookie = decodeURIComponent(cookie.substring(cookiePrefix.length));
        }
        return pgCookie;
    },
    setPaginationIndex (bookID, valueName, value) {
        const paramName = bookID === "" ? `$${valueName}` : `${bookID}_${valueName}`;
        // 设置cookie，过期时间为365天
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 365);
        document.cookie = `${paramName}=${encodeURIComponent(value)}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`;
        window.location.reload();
    },
    /**
     * 调用后端 /api/bookmarks 接口，更新书签信息
     * @param {Object} params
     * @param {string} params.type - 书签类型，例如 'auto'
     * @param {string} params.bookId - 书籍ID
     * @param {number} params.pageIndex - 页码（1 起始）
     * @param {string} [params.label='自动书签'] - 书签名称，当前后端固定为自动书签，仅用于日志
     * @returns {Promise<Object|string>} 后端返回的响应体
     */ async UpdateBookmark ({ type: type = 'auto', bookId: bookId, pageIndex: pageIndex, description: description = '' } = {}) {
        if (!bookId) {
            const error = new Error('UpdateBookmark: bookId is required');
            if (this.debugMode) console.error(error);
            throw error;
        }
        if (!Number.isInteger(pageIndex) || pageIndex <= 0) {
            const error = new Error('UpdateBookmark: pageIndex must be a positive integer');
            if (this.debugMode) console.error(error);
            throw error;
        }
        // 第一页是默认阅读位置，不创建自动阅读记录。
        if (type === 'auto' && pageIndex === 1) return;
        if (description === '') description = `${$700abaf03ac46714$var$browser} in ${$700abaf03ac46714$var$system}`;
        const payload = {
            type: type,
            book_id: bookId,
            page_index: pageIndex,
            description: description
        };
        let bookmarkURL = '/api/bookmarks';
        const remoteStore = $700abaf03ac46714$var$currentRemoteStore;
        if (remoteStore) bookmarkURL = $700abaf03ac46714$var$setURLQueryParam(bookmarkURL, 'remote_store', remoteStore);
        const response = await fetch($700abaf03ac46714$var$comigoPath(bookmarkURL), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(payload)
        });
        const contentType = response.headers.get('content-type') || '';
        const isJSON = contentType.includes('application/json');
        const responseBody = isJSON ? await response.json() : await response.text();
        if (!response.ok) {
            const error = new Error(`UpdateBookmark failed: ${response.status} ${response.statusText}`);
            if (this.debugMode) console.error('[UpdateBookmark] error', error, responseBody);
            throw error;
        }
        return responseBody;
    },
    // 检测并设置视口方向
    checkOrientation () {
        const isPortrait = window.innerHeight > window.innerWidth;
        this.isPortrait = isPortrait;
        this.isLandscape = !isPortrait;
    },
    // 初始化方法
    init () {
        // 设置初始方向
        this.checkOrientation();
        // 添加视口变化监听
        window.addEventListener('resize', ()=>{
            this.checkOrientation();
        });
    }
});
// 旧版本可能留下非 scroll/flip 的 global.readMode，统一回落到卷轴阅读。
if (![
    'scroll',
    'flip'
].includes(Alpine.store('global').readMode)) Alpine.store('global').readMode = 'scroll';
// 初始化全局存储
document.addEventListener('alpine:initialized', ()=>{
    Alpine.store('global').init();
});
if ($700abaf03ac46714$var$currentRelativePath.includes('/flip/')) Alpine.store('global').readMode = 'flip';
else if ($700abaf03ac46714$var$currentRelativePath.includes('/scroll/')) Alpine.store('global').readMode = 'scroll';


// BookShelf 书架设置
Alpine.store('shelf', {
    bookCardMode: Alpine.$persist('gird').as('shelf.bookCardMode'),
    showFilename: Alpine.$persist(true).as('shelf.showFilename'),
    showFileIcon: Alpine.$persist(true).as('shelf.showFileIcon'),
    simplifyTitle: Alpine.$persist(true).as('shelf.simplifyTitle'),
    // WebView 不支持书籍新窗口；忽略旧设置，普通浏览器仍独立持久化。
    openInNewTab: Alpine.store('global').wailsBook ? false : Alpine.$persist(false).as('shelf.openInNewTab'),
    bookCardShowTitleFlag: Alpine.$persist(true).as('shelf.bookCardShowTitleFlag'),
    readingProgressPercent: Alpine.$persist(false).as('shelf.readingProgressPercent'),
    syncScrollFlag: false,
    // 屏幕宽横比,inLandscapeMode的判断依据
    aspectRatio: 1.2,
    // 可见范围宽高的具体值
    clientWidth: 0,
    clientHeight: 0
});


function $49d14ac3f2544bc5$var$isScrollReadPage() {
    const pathname = window.ComiGoRelativePath ? window.ComiGoRelativePath(window.location.pathname) : window.location.pathname;
    return pathname.split("/").filter(Boolean)[0] === "scroll";
}
function $49d14ac3f2544bc5$var$normalizeScrollPageLimit(value) {
    const pageLimit = parseInt(value, 10);
    return Number.isInteger(pageLimit) && pageLimit > 0 ? pageLimit : 32;
}
// Scroll 卷轴阅读
Alpine.store("scroll", {
    simplifyTitle: Alpine.$persist(true).as("scroll.simplifyTitle"),
    //下拉模式下，漫画页面的底部间距。单位px。
    marginBottomOnScrollMode: Alpine.$persist(0).as("scroll.marginBottomOnScrollMode"),
    // 卷轴阅读的加载策略：infinite=一次加载全部，lazy=延迟加载，paged=分页加载
    loadMode: Alpine.$persist("infinite").as("scroll.loadMode"),
    // 延迟加载与分页加载每批页面上限
    pageLimit: Alpine.$persist(32).as("scroll.pageLimit"),
    // 卷轴阅读的同步滚动,目前还没做
    syncScrollFlag: Alpine.$persist(false).as("scroll.syncScrollFlag"),
    imageMaxWidth: 400,
    // 屏幕宽横比,inLandscapeMode的判断依据
    aspectRatio: 1.2,
    // 可见范围宽高的具体值
    clientWidth: 0,
    clientHeight: 0,
    //漫画页的单位,是否使用固定值
    widthUseFixedValue: Alpine.$persist(true).as("scroll.widthUseFixedValue"),
    //竖屏(Portrait)状态的漫画页宽度,百分比
    portraitWidthPercent: Alpine.$persist(100).as("scroll.portraitWidthPercent"),
    //横屏(Landscape)状态的漫画页宽度,百分比
    singlePageWidth_Percent: Alpine.$persist(60).as("scroll.singlePageWidth_Percent"),
    doublePageWidth_Percent: Alpine.$persist(60).as("scroll.doublePageWidth_Percent"),
    //横屏(Landscape)状态的漫画页宽度。px。
    singlePageWidth_PX: Alpine.$persist(800).as("scroll.singlePageWidth_PX"),
    doublePageWidth_PX: Alpine.$persist(800).as("scroll.doublePageWidth_PX"),
    //书籍数据,需要从远程拉取
    //是否显示顶部页头
    showHeaderFlag: true,
    //是否显示页数
    showPageNum: Alpine.$persist(false).as("scroll.showPageNum")
});
if ($49d14ac3f2544bc5$var$isScrollReadPage()) {
    const scrollURLParams = new URLSearchParams(window.location.search);
    const scrollStore = Alpine.store("scroll");
    // page 是所有阅读模式共用的精确书页，limit 才表示卷轴分页加载。
    if (scrollURLParams.has("limit")) {
        scrollStore.loadMode = "paged";
        scrollStore.pageLimit = $49d14ac3f2544bc5$var$normalizeScrollPageLimit(scrollURLParams.get("limit"));
    } else if (scrollStore.loadMode === "paged" || ![
        "infinite",
        "lazy"
    ].includes(scrollStore.loadMode)) scrollStore.loadMode = "infinite";
    scrollStore.pageLimit = $49d14ac3f2544bc5$var$normalizeScrollPageLimit(scrollStore.pageLimit);
}


// Flip 翻页阅读
Alpine.store('flip', {
    imageMaxWidth: 400,
    //自动隐藏工具条
    autoHideToolbar: Alpine.$persist(false).as('flip.autoHideToolbar'),
    //自动对齐
    autoAlign: Alpine.$persist(true).as('flip.autoAlignTop'),
    //是否显示页头
    show_header: Alpine.$persist(true).as('flip.show_header'),
    //是否显示页脚
    showFooter: Alpine.$persist(true).as('flip.showFooter'),
    //是否显示页数
    showPageNum: Alpine.$persist(true).as('flip.showPageNum'),
    //是否是日本漫画【右半屏翻页,从左到右(true)】【右半屏翻页,从右到左(false)】
    mangaMode: Alpine.$persist(true).as('flip.mangaMode'),
    //触摸滑动翻页
    swipeTurn: Alpine.$persist(true).as('flip.swipeTurn'),
    //鼠标滚轮翻页
    wheelFlip: Alpine.$persist(false).as('flip.wheelFlip'),
    //双页模式
    doublePageMode: Alpine.$persist(false).as('flip.doublePageMode'),
    //素描模式标记
    sketchModeFlag: false,
    //是否显示素描提示
    showPageHint: Alpine.$persist(false).as('flip.showPageHint'),
    //翻页间隔时间
    sketchFlipSecond: 30,
    //计时用,从0开始
    sketchSecondCount: 0,
    // ============ 滑动动画配置（新增）============
    // 滑动动画持续时间（毫秒）
    swipeAnimationDuration: Alpine.$persist(300).as('flip.swipeAnimationDuration'),
    // 回弹动画持续时间（毫秒）
    resetAnimationDuration: Alpine.$persist(400).as('flip.resetAnimationDuration'),
    // 滑动阈值（像素）- 超过这个值才会触发翻页
    swipeThreshold: Alpine.$persist(100).as('flip.swipeThreshold'),
    // 快速滑动超时时间（毫秒）
    swipeTimeout: Alpine.$persist(300).as('flip.swipeTimeout'),
    // ============ 其他可配置参数（新增）============
    // 预加载图片范围
    preloadRange: Alpine.$persist(10).as('flip.preloadRange'),
    // 滚轮节流延迟（毫秒）
    wheelThrottleDelay: Alpine.$persist(250).as('flip.wheelThrottleDelay'),
    // WebSocket 最大重连次数
    websocketMaxReconnect: Alpine.$persist(200).as('flip.websocketMaxReconnect'),
    // WebSocket 重连间隔（毫秒）
    websocketReconnectInterval: Alpine.$persist(3000).as('flip.websocketReconnectInterval')
});


/**
 * 复用一个全局 SSE 连接接收后端事件：处理界面刷新通知，并把日志转交给设置页日志面板。
 * 后端的 ui_suggest_reload 与 log 事件来自 tools/sse_hub；日志面板通过 __comigoLogAppend 接入同一连接。
 */ // 便携文件没有后端；登录页与公开手册也不应发起需要 JWT 的书库事件连接。
function $2b35c1b6c50e1a54$var$shouldEnableComigoSSE() {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return false;
    if (window.location.protocol === 'file:') return false;
    const pathname = window.ComiGoRelativePath ? window.ComiGoRelativePath(window.location.pathname) : window.location.pathname;
    return pathname !== '/login' && pathname !== '/manual' && !pathname.startsWith('/manual/');
}
// 这三类通知表示书库数据已经完成重扫，书架和设置页可直接刷新，无需再次确认。
const $2b35c1b6c50e1a54$var$libraryRescanReloadReasons = new Set([
    'library_rescan_done',
    'auto_library_rescan_done',
    'single_store_rescan_done'
]);
// 仅在展示书库或设置数据的页面处理整页刷新；阅读页不应被后台通知打断。
function $2b35c1b6c50e1a54$var$shouldShowUISuggestReloadPrompt() {
    const p = window.ComiGoRelativePath ? window.ComiGoRelativePath(window.location.pathname) : window.location.pathname;
    if (p === '/settings') return true;
    if (p === '/' || p === '/index.html' || p === '/search') return true;
    if (p.startsWith('/shelf/')) return true;
    return false;
}
function $2b35c1b6c50e1a54$var$isLibraryRescanReloadReason(reason) {
    return $2b35c1b6c50e1a54$var$libraryRescanReloadReasons.has(reason);
}
// reason 与 locale 中 ui_suggest_reload_reason_* 的后缀一致，缺少翻译时回退到通用提示。
function $2b35c1b6c50e1a54$var$getReloadPromptMessage(reason) {
    const key = 'ui_suggest_reload_reason_' + reason;
    const translated = typeof i18next !== 'undefined' && i18next.t ? i18next.t(key) : key;
    if (translated && translated !== key) return translated;
    return typeof i18next !== 'undefined' && i18next.t ? i18next.t('ui_suggest_reload_default') : 'Data was updated on the server. Reload the page to see the latest UI?';
}
// 非书库重扫通知使用项目现有的 showMessage 确认框，且同一时间只显示一个刷新提示。
function $2b35c1b6c50e1a54$var$showReloadPrompt(reason) {
    if (!$2b35c1b6c50e1a54$var$shouldShowUISuggestReloadPrompt()) return;
    if (typeof showMessage !== 'function' || window.__comigoReloadPromptOpen) return;
    window.__comigoReloadPromptOpen = true;
    showMessage({
        message: $2b35c1b6c50e1a54$var$getReloadPromptMessage(reason),
        buttons: 'confirm_cancel',
        onConfirm: ()=>{
            window.__comigoReloadPromptOpen = false;
            $2b35c1b6c50e1a54$var$reloadComigoPage();
        },
        onCancel: ()=>{
            window.__comigoReloadPromptOpen = false;
        }
    });
}
// 书库重扫完成后，书架和设置页直接刷新；全局标记避免同批通知重复触发 reload。
function $2b35c1b6c50e1a54$var$autoReloadAfterLibraryRescan() {
    if (!$2b35c1b6c50e1a54$var$shouldShowUISuggestReloadPrompt() || window.__comigoAutoReloadQueued) return;
    window.__comigoAutoReloadQueued = true;
    $2b35c1b6c50e1a54$var$reloadComigoPage();
}
// 设置页日志面板尚未挂载时直接丢弃日志；连接本身仍继续接收后续事件。
function $2b35c1b6c50e1a54$var$appendSharedLog(line) {
    if (typeof window.__comigoLogAppend === 'function') window.__comigoLogAppend(line);
}
// 取消尚未执行的延迟连接，页面即将卸载时不能再新建 EventSource。
function $2b35c1b6c50e1a54$var$clearQueuedComigoSSEStart() {
    if (window.__comigoSSEStartTimer) {
        clearTimeout(window.__comigoSSEStartTimer);
        window.__comigoSSEStartTimer = null;
    }
    window.__comigoSSEStartQueued = false;
}
// 主动关闭当前 SSE；由 reload/pagehide 共用，避免卸载时遗留被浏览器标记为中断的长连接。
function $2b35c1b6c50e1a54$var$closeComigoSSE() {
    $2b35c1b6c50e1a54$var$clearQueuedComigoSSEStart();
    if (!window.__comigoSSEInstance) return;
    try {
        window.__comigoSSEInstance.close();
    } catch (_) {}
    window.__comigoSSEInstance = null;
}
// 刷新前先主动关闭长连接，避免浏览器把正常卸载记录为 SSE 请求异常。
function $2b35c1b6c50e1a54$var$reloadComigoPage() {
    $2b35c1b6c50e1a54$var$closeComigoSSE();
    window.location.reload();
}
// 等待页面 load 后再延迟一秒连接；pageshow 恢复时也复用这套去重逻辑。
function $2b35c1b6c50e1a54$var$queueComigoSSEStart() {
    if (window.__comigoSSEStartQueued) return;
    window.__comigoSSEStartQueued = true;
    const start = ()=>{
        window.__comigoSSEStartTimer = setTimeout(()=>{
            window.__comigoSSEStartTimer = null;
            window.__comigoSSEStartQueued = false;
            $2b35c1b6c50e1a54$var$comigoSSEInit();
        }, 1000);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {
        once: true
    });
}
// 集中处理界面刷新、日志、显式 tick 与默认 message 事件；默认 message 额外显示全局提示。
function $2b35c1b6c50e1a54$var$comigoAttachSSEListeners(es) {
    es.addEventListener('ui_suggest_reload', (e)=>{
        let reason = 'default';
        try {
            const data = JSON.parse(e.data || '{}');
            if (data.reason) reason = data.reason;
        } catch (_) {}
        if ($2b35c1b6c50e1a54$var$isLibraryRescanReloadReason(reason)) {
            $2b35c1b6c50e1a54$var$autoReloadAfterLibraryRescan();
            return;
        }
        $2b35c1b6c50e1a54$var$showReloadPrompt(reason);
    });
    es.addEventListener('log', (e)=>{
        $2b35c1b6c50e1a54$var$appendSharedLog(e.data);
    });
    es.addEventListener('tick', (e)=>{
        $2b35c1b6c50e1a54$var$appendSharedLog('[tick] ' + e.data);
    });
    es.onmessage = (e)=>{
        if (typeof showToast === 'function') showToast(e.data, 'info');
        $2b35c1b6c50e1a54$var$appendSharedLog('<span style="color:oklch(62.7% 0.194 149.214)">[message]</span>' + e.data);
    };
    es.onopen = ()=>{
        const text = typeof i18next !== 'undefined' && i18next.t ? i18next.t('settings_log_sse_connected') : 'SSE connected';
        $2b35c1b6c50e1a54$var$appendSharedLog('<span style="color:oklch(62.7% 0.194 149.214)">[open]</span> ' + text);
    };
    es.onerror = ()=>{
        const closed = typeof EventSource !== 'undefined' && es.readyState === EventSource.CLOSED;
        const text = closed ? typeof i18next !== 'undefined' && i18next.t ? i18next.t('settings_log_sse_closed') : 'closed' : typeof i18next !== 'undefined' && i18next.t ? i18next.t('settings_log_sse_retrying') : 'retrying';
        $2b35c1b6c50e1a54$var$appendSharedLog('<span style="color:oklch(57.7% 0.245 27.325)">[error]</span> ' + text);
    };
}
// 返回当前可用连接；只有旧连接已关闭时才创建新的 EventSource。
function $2b35c1b6c50e1a54$var$comigoSSEInit() {
    if (!$2b35c1b6c50e1a54$var$shouldEnableComigoSSE()) return null;
    if (window.__comigoSSEInstance) {
        if (window.__comigoSSEInstance.readyState === EventSource.CLOSED) window.__comigoSSEInstance = null;
        else return window.__comigoSSEInstance;
    }
    if (window.__comigoSSEStartQueued) return window.__comigoSSEInstance;
    // 页面初次加载时稍后再连，避免浏览器把 SSE 长连接误报为加载中断。
    if (document.readyState !== 'complete') {
        $2b35c1b6c50e1a54$var$queueComigoSSEStart();
        return null;
    }
    const sseURL = window.ComiGoPath ? window.ComiGoPath('/api/sse') : '/api/sse';
    const es = new EventSource(sseURL, {
        withCredentials: true
    });
    window.__comigoSSEInstance = es;
    $2b35c1b6c50e1a54$var$comigoAttachSSEListeners(es);
    return es;
}
// 日志面板可能晚于主包脚本执行，因此暴露初始化入口供其确认共享连接已经建立。
window.__comigoSSEInit = $2b35c1b6c50e1a54$var$comigoSSEInit;
// 全局启动 SSE；具体事件处理仍由上面的路径判断决定，阅读页不会被重扫通知打断。
$2b35c1b6c50e1a54$var$queueComigoSSEStart();
// 页面卸载时主动关闭 SSE，并取消尚未执行的延迟启动，避免卸载过程中创建/留下
// 被中断(aborted)的 /api/sse 请求。
if (typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', ()=>{
        $2b35c1b6c50e1a54$var$closeComigoSSE();
    });
    window.addEventListener('pageshow', ()=>{
        $2b35c1b6c50e1a54$var$queueComigoSSEStart();
    });
}
// 通知设置页日志面板：全局初始化入口已经可以调用。
window.dispatchEvent(new Event('comigo:sse-ready'));


// Start Alpine.
Alpine.start();

})();
//# sourceMappingURL=main.js.map
