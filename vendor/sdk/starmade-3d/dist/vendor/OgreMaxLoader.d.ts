/**
 * Loads OgreMax XML files and converts them to Three.js objects.
 * @extends THREE.Loader
 */
export class OgreMaxLoader extends THREE.Loader<any, string> {
    /** @param {THREE.LoadingManager} [manager] – reuse an existing manager (defaults to a fresh one). */
    constructor(manager?: THREE.LoadingManager);
    /**
     * Set the path where textures are located (relative to the XML file).
     * This is used by the {@link THREE.DotMaterialLoader} to resolve texture URLs.
     * @param {string} value – absolute or relative path
     */
    set texturePath(value: string);
    /** @returns {string} absolute or relative path to the Ogre XML file */
    get texturePath(): string;
    /**
     * Load any Ogre XML document (.scene, .mesh, .skeleton).
     * @param {string}																										url				- the URL to the XML file (absolute or relative)
     * @param {(obj:THREE.Object3D|THREE.SkinnedMesh| {skeleton:THREE.Skeleton, animations:THREE.AnimationClip[]})=>void}	[onLoad]		- callback fired when the file is loaded and parsed
     * @param {(event:ProgressEvent)=>void}																			[onProgress]	- callback fired during loading, receives a Three.js-compatible progress event
     * @param {(err:Error)=>void}																							[onError]		- callback fired on error, receives an Error object
     * @returns {Promise<THREE.Object3D|THREE.SkinnedMesh|{skeleton:THREE.Skeleton, animations:THREE.AnimationClip[]}>}						- resolves with the loaded object(s) or rejects on error
     * @throws {OgreMaxError}																												- if the root node is not recognized or if an error occurs during parsing
     */
    load(url: string, onLoad?: (obj: THREE.Object3D | THREE.SkinnedMesh | {
        skeleton: THREE.Skeleton;
        animations: THREE.AnimationClip[];
    }) => void, onProgress?: (event: ProgressEvent) => void, onError?: (err: Error) => void): Promise<THREE.Object3D | THREE.SkinnedMesh | {
        skeleton: THREE.Skeleton;
        animations: THREE.AnimationClip[];
    }>;
    /**
     * Parse the XML string into Three.js objects.
     * Dispatches on root-node name.
     * @param	{XMLDocument} xml	- the Ogre XML document to parse
     * @returns {{scene?:THREE.Scene, mesh?:THREE.SkinnedMesh, skeleton?:{skeleton:THREE.Skeleton, animations:THREE.AnimationClip[]}}} - parsed data object
     * @throws {OgreMaxError}		- if the root node is not recognized
     */
    parse(xml: XMLDocument): {
        scene?: THREE.Scene;
        mesh?: THREE.SkinnedMesh;
        skeleton?: {
            skeleton: THREE.Skeleton;
            animations: THREE.AnimationClip[];
        };
    };
    #private;
}
/**
 * Loader for legacy Ogre *.material* text files.
 * Produces an **array of THREE.MeshPhongMaterial** objects, one per pass.
 */
export class DotMaterialLoader extends THREE.Loader<any, string> {
    /**
     * Create a new DotMaterialLoader instance.
     * @param {THREE.LoadingManager} [manager=THREE.DefaultLoadingManager] - the loading manager to use
     * @return {DotMaterialLoader} - the new loader instance
     * @throws {TypeError} - if manager is not a THREE.LoadingManager instance
     */
    constructor(manager?: THREE.LoadingManager);
    textureLoader: THREE.TextureLoader;
    /** @param {string} value - the texture path for loading textures (default: same as `path`) */
    set texturePath(value: string);
    /** @returns {string} - the texture path for loading textures (default: same as `path`) */
    get texturePath(): string;
    /**
     * Fetch a *.material* text file, convert it to Three.js materials.
     * @param	{string}								url				- the URL of the material file to load
     * @param	{function(THREE.Material[]):void}		[onLoad]		- callback for successful load
     * @param	{function(ProgressEvent):void}			[onProgress]	- callback for Three.js-compatible progress events
     * @param	{function(Error):void}					[onError]		- callback for errors
     * @returns {Promise<THREE.MeshPhongMaterial[]>}					- the loaded materials
     */
    load(url: string, onLoad?: (arg0: THREE.Material[]) => void, onProgress?: (arg0: ProgressEvent) => void, onError?: (arg0: Error) => void): Promise<THREE.MeshPhongMaterial[]>;
    /**
     * Convert a *.material* source string to an array of MeshPhongMaterial.
     * @param	{string}					text		- the material source text (e.g. from a *.material* file)
     * @param	{string}					texturePath	- optional base path for textures (default: same as `path`)
     * @returns {THREE.MeshPhongMaterial[]}				- the parsed materials, one per pass
     */
    parse(text: string, texturePath?: string): THREE.MeshPhongMaterial[];
    #private;
}
export type LoaderErrorCode = "E_IO" | "E_XML" | "E_FORMAT" | "E_RUNTIME" | "E_RANGE";
import * as THREE from 'three';
//# sourceMappingURL=OgreMaxLoader.d.ts.map