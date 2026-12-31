const {buildSync}=require('esbuild')
buildSync({
  absWorkingDir:__dirname,
  entryPoints:['./src/contact.jsx'],
  outfile:'dist/contact.js', bundle:true, minify:true,
  define:{'process.env.NODE_ENV':'"production"'}
})
