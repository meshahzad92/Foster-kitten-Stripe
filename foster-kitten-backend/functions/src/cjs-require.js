// this allows the use of require in nodejs modules - import to files useing require function

import { createRequire } from "module";

const require = createRequire(import.meta.url);

export default require;