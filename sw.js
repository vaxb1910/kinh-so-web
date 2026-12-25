const version="2.7.0",packs={"voice":["transformers.min.js","ort-wasm-simd-threaded.jsep.wasm","ort-wasm-simd-threaded.jsep.mjs","pho/small/config.json","pho/small/tokenizer_config.json","pho/small/generation_config.json","pho/small/tokenizer.json","pho/small/preprocessor_config.json","pho/small/onnx/encoder_model_quantized.onnx","pho/small/onnx/decoder_model_merged_quantized.onnx"],"medium":["transformers.min.js","ort-wasm-simd-threaded.jsep.wasm","ort-wasm-simd-threaded.jsep.mjs","pho/medium/config.json","pho/medium/tokenizer_config.json","pho/medium/generation_config.json","pho/medium/tokenizer.json","pho/medium/preprocessor_config.json","pho/medium/onnx/encoder_model_quantized.onnx","pho/medium/onnx/decoder_model_merged_quantized.onnx"],"large":["transformers.min.js","ort-wasm-simd-threaded.jsep.wasm","ort-wasm-simd-threaded.jsep.mjs","pho/large/config.json","pho/large/tokenizer_config.json","pho/large/generation_config.json","pho/large/tokenizer.json","pho/large/preprocessor_config.json","pho/large/onnx/encoder_model_quantized.onnx","pho/large/onnx/decoder_model_merged_quantized.onnx"],"zip":["zip-worker.js","sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip30/encoder.int8.onnx","zip30/decoder.onnx","zip30/joiner.int8.onnx","zip30/tokens.txt"],"core":["pho-worker.js","mic-pcm.js","index.html","manifest.webmanifest","app-192.png","app-512.png","kinh-so.css","kinh-so.js","danh-muc.js"],"print":["so-khai.woff2","so-nom.woff2","model-Qu.js","model-Nh.js","model-So.js"],"preview":["xem.js"],"excel":["mau-Qu.js","mau-Nh.js","mau-So.js"],"ocr":["libs.js"],"hand":["encoder.js","decoder.js"]};
const remote={"pho/small/config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/config.json","size":1230,"hash":"oeyvangeXQWhtPbc+Zcbn4ecwj1bYg9upXYq5JasSVo="},"pho/small/tokenizer_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/tokenizer_config.json","size":20538,"hash":"N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg="},"pho/small/generation_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/generation_config.json","size":3832,"hash":"aXfABqd6yT2s1BI3nX36I3ZYmktz6YXYrZEh4E/Lvh4="},"pho/small/tokenizer.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/tokenizer.json","size":3654002,"hash":"7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY="},"pho/small/preprocessor_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/preprocessor_config.json","size":356,"hash":"mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8="},"pho/small/onnx/encoder_model_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/onnx/encoder_model_quantized.onnx","size":98090428,"hash":"WZlMFPs+lSPhtRj/0tnrIVLIxsh0O/Iti9ity1hwri8="},"pho/small/onnx/decoder_model_merged_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/onnx/decoder_model_merged_quantized.onnx","size":195141854,"hash":"xSTyeIRewf3BV/XA/GsFpUH5DKEdn2NiwuY9x4Fo4Jw="},"pho/medium/config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/config.json","size":1231,"hash":"wPOdpd6tkJNXKKmRe7FbfyBHNlLQSGCoSQVeVFWKHYI="},"pho/medium/tokenizer_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/tokenizer_config.json","size":20538,"hash":"N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg="},"pho/medium/generation_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/generation_config.json","size":3719,"hash":"p3b8bnW6us99ADZoe21g1bnqP3cRaoC8MjlJUFuO9VA="},"pho/medium/tokenizer.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/tokenizer.json","size":3654002,"hash":"7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY="},"pho/medium/preprocessor_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/preprocessor_config.json","size":356,"hash":"mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8="},"pho/medium/onnx/encoder_model_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/onnx/encoder_model_quantized.onnx","size":323453489,"hash":"DKCvuS6/ouc+lRuaUiU54HGy8FU0FyMQ7npIosw5yxA=","parts":["wDGaWRGKf4Aw5TyPC7yX8v1ZiWcffkgXq178Frf4wVc=","1J7AlXxspd9tCbLxvfk7fFcQd3xy4+wAjszPO6Vb4U4=","zgYVqwOhYzqqBOWljBvflP9Gf4KwxKf7YpUh9McqP1Y=","Ab/SwajQXyDvKcOgcjypy/Uvq+3pxMMoJ2xnvFd6D4w=","SKAflbuHPfrRAiA2GJI0XcelrMJ8p/upGJa3jvVBGl8=","5OwimYk/crxdn/yX7rJlU/ttomP05GMf9kYYVNAJgxk=","urpmNpLYB2P8CO3ZBQM6pfi90kfHSdKN7t1Oqp5cqKc=","BfFk+XGFRKHlJfeaVHO3/Wdltew2NpLlM+LZx7UqEsA=","m9TXxnEjcvJuaM9e26hGCiKTyWG/Y5wB5W35zefRolw=","tE0grPlVPF1zTGgnVyTqygQlxxkWylr75y9DkyGZYOY=","0D0sOcVSPOszZaXQuyAlVp1hVAQlgjSVhQLQFDtixTw=","VmBSmuWAZwtRIsZS0IdiV3V5TvKCHIN083WmvYBop1s=","iPAcWmXEFDYt45LsDffZx4pAZF1+o0hirogZUyVPMvw=","7qY+0rGBPjYn6cd6FS9CFMJMiP+DzFQGcLo6nyaYNlE=","dtZP8OMP2XAgrk0T4myG/Tc21IoMzOteDUKuiA0Dl50=","plDRhBQQxUOgFueJmzY7VrFWYRBiZaaOpd9ZE4obsjo=","DFG67XEIgTiW6pNrgw+qLEDOtxCnlomrMT5KvW4TVmw=","3UZY23hHTjTfgtQJTWtoVejWme5avlnxqyEyWoEbFYc=","tfLu1GUue+hi/7Ag2vjv9h277rJTnvzNNAo0K5VpmCI=","NIlrqMFf0iHPekuvyr+MVSb4dHuqpz2uJT4Thf4nSYU="],"step":16777216},"pho/medium/onnx/decoder_model_merged_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-medium-mobile/resolve/59512537f0f39c2a42d1b0d29231b9ecc904ec13/onnx/decoder_model_merged_quantized.onnx","size":513503777,"hash":"5Gq+Qle/PR08wWNbyfhzRZxc2mzJ+Ys9ayU2iP8TkX8=","parts":["Lg2H/6PAi+U72nCUg5MHeUGVvwJA4cSIIsfSKU9XZ18=","NGwhmCKoA1B/EXtFCT0/SrQ/BQABD2CUc6DenTapIpo=","HhWXvgS7iSWCc97sOx97UJfAeIrJ4DYQCIul8jPuvwc=","8jOmZRb+mHhY55NWcXHjh08jLkw4fC2ZSyvS4tesBs4=","GFJYmfurNAtUlMUMkaavg8OSppytcPgf+mOR7VPyxik=","BsUncHymicneaB401r3Vhv3//KhJxnTQWOfp1clNZsc=","KlfCVYhDF5f4SY2ybNrpqdHcFXOQdrLPhSXyB7mbI3w=","30v8Mw5vGJPomLk6P1LgHAiB+FN7wF7Y/+RYFSY5OHA=","djCz0yfnjOO5JfgZWJKdeyHSn6wWeijnf4K9hq8YHkU=","oHgmNkeFVUwlddd29tciAwy4l2+NBq1+kbBnktSRzcE=","Zs+27q+kCCqkeibdxbU5WNycHciNB7G/sBKSattvDSw=","S2dsJNlEeoWllV9GJZTW67Qt0WUlvdz81Sq/GKOo79c=","JOP18fs7mFHYPPShjJmTAYhACW5pz/KW+fsBHdqt65g=","rh09DfrHjFEiSYWehVPWL1zdibhAvRm5RKSxOG38qgM=","3D3WR0d2ameaorv9WSIKZI387mKN5tJ5kZutCK8k1og=","SXxlFy/LG8gVR9apsrSTUYjMqOyDltYcKv9bHVoRMtU=","lLZeu5DYm6AftmGWEloY57xZgHL6xIVbjkFD0Dxv70o=","fJswy/MPIHNbZBu5AI2CaP8tlZTIftw/87EEE8YH0Q0=","Jn4t8UPI4Imos9j23hA9tpNgyNYlqk4IPrwCXmAmc6M=","g8ln9W8pgG0aaJPIER8hVWN9q7ZaGBnidctJA7nVwwk=","3xzUeSR0vrct/wAruZ+iUPe8aPrgY6jD2Q7xuQzYLfM=","bMhVKL0A+KL03mP9PCdEFeAZ/fj4ks2BZdAaeSxEipA=","FHsF7Uy4m3k5JvQ6t8+SCgtxsyhG++o4e2UX3y56rf0=","8sJ+76ONzk+ae4lnxAwfU5AUm0cl8ggO/hAw7hYlcxc=","v1j+si1Wz3JkmR9HoFKgywypDyo0pNGDZ0XgN8rTZGA=","seqEgMttMbiQ06anOPHZZbbbKyJQgBN+h+mUbbwa9GY=","TEF5joLdCpgdxAa1MEzCYj2FEeuY/xX49uLANMc7UjE=","SWDTQ70FvjBZi+Enihknzbhsm7DgGTRzUOn6PTKMU7Q=","D2DN+Je6aPnvyO61AUlpNOMAVaID5mWb/8oNb4to1Bg=","Lt4Japvhkv784M4mwngcItgt5vEzsONjLf6u6r9U8+g=","sp+3l2xVaRSkKdd6P/rkfYyFUbCDs0WT83ulFY++ecw="],"step":16777216},"pho/large/config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/config.json","size":1231,"hash":"PVwd1Nh3ILrL2gJCXVG4VzXD7QRwysYnhXqJl1wVxEc="},"pho/large/tokenizer_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/tokenizer_config.json","size":20538,"hash":"N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg="},"pho/large/generation_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/generation_config.json","size":4258,"hash":"ziIhQcRVFKpBLFmPrUNSg2ZWNYUUNXK+BqARxCf9A1k="},"pho/large/tokenizer.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/tokenizer.json","size":3654002,"hash":"7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY="},"pho/large/preprocessor_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/preprocessor_config.json","size":356,"hash":"mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8="},"pho/large/onnx/encoder_model_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/onnx/encoder_model_quantized.onnx","size":660476745,"hash":"V8/VmQOKjw3yewwqwSDAcQHWfC9RT310GsCtDn65XoA=","parts":["j+nBJx7e0hjsoHxlP4do7rXYX10F1iVt2cFB5qJHiNg=","SRyMN2lCWJQoEE3XlWUX2multX5M/uZtW2ei8sSMI0A=","BncPNkAOq4ZRhZGBjv07IbjAzziV2FKY3qOhu2MkeGo=","cbPH6HKkKHFy43+n00M2O4rcDATZ5yKgL905UZz5CBY=","2IuDvkNMWorqcKzS5r3lpF4jUr7p86l4Lipr8yBEQyI=","T9z/ZOD5dinHMH3QhL4u9JQvK5r7H+uG5hRJbCkKQNk=","sFluapDL8uVHFDpAXLWhIybaVrKE7gql+Lz0oJ73xXs=","mWSpZkZhRK/eOaWS1V5OoIiQugZjfbvERC9ttpf9t+o=","zQJvfI4yurxIFB50XFqYbgXRet7Xmsnn8rYge0Upups=","K7XNgjka8ihR6asyY/DqHCBR5qWTTIRr96LSezLEoGs=","5+014tHbzJnmkrFIzcGmjkk3IDEVlk4npbYdCeLIEmA=","/PQGQDDdGSqu/EdSVgjGcBqXIgxSjDrUXQY4nb6ywNs=","viXzI2FeLJ3pv4jkm+sdjB5Np8c4LvKNfOFoh5rw7iM=","wBRzKA0AtARNosy6qrsZgUZSLIKROAInYDV4TEtP34Y=","+yUoqPtswJuWbwX0NqBuTiZTxBoteH+1q7Y6iOt9sks=","DQkUx8cC55ShvArYE0qF3ehU/V4CCO6tAvVG/6h/ehA=","Rrpwq1Hb+GZx4F++jqvc4HXQ/7HDmFz0T6KhZ3WNesU=","l5azpPbwrTAGyyHccL/2hOIEl9YApWqLXyKZvcCahfY=","VzNzI7/5Q0dox9UF/GcMP3ZWFhuuhJgBwn8uOp3eHZg=","MpMWfRVbv1/w88qk1LXN185/wFoitvUPKLnStHsGeVg=","1Q6wAi6myZ4LP/iQlISpjvOhrgKRARHiLrsCLQzaKzQ=","lrmV37zej5jATGZ0p8Um83LE8s3/X0ArijjMmGOLOAA=","gvKWGCm81Y0ouwykz++fatp5vT9ee1GMvdTNie7qF3o=","3+rahAEglXeWPyyDK18gyc1pg3m7oKN2J1yTwN0VVLg=","N9oCOuomuVyAEj9Y0HOPPuR268b6Y+RcVPHifNAZ7CM=","kmEcRAStJUkWPeFJAI2iHTdBc9zUws9enX61DjG3J9U=","LtH7O3dUrtjTHdeQbADBhtFPPO/WuavVId5OQBT2Zgo=","vLixHEivMRrms1FubUg+QeYrRfWQm+be84wdgRMbpHA=","1Ae2mVcg6D2CZO0Wmp/gXysCeDMeSMKooDVN56SZM+k=","nreEpcMV9UUnu/67+VLXuiuU9ynqbf7djP+mbvncQ6c=","GdayL6oZzWHBri9o3Crj5xwyX8/DLIvOOuE9n4KDyPw=","dqwvRzTVU7T5m0wywsJN9zNuSXqD6LMyzDn9zzLb93U=","9gdUVxgSnzSrOCtoA0pebIYOMgKkB0adq/hwtdIAAaw=","kzcchQU6YS+jaHVDRv/RRgo6J4AjIlbDhhp94UBoD+Q=","SAcpj8D1ZYTn00pGj4yS+8efs92N+wDwiR+RAfxRmrk=","aMcAYBcH64KZi9jvJwCZs+sbei1ixN9CpCFlC7sJJ1w=","fARWMa/04bpGm8SqNkJIJg8XIJfw8LKbkkff++8VDdA=","SfEqIXOrWKROOnznmU3z+H0GJpCfysAVHIzzuqI7QEE=","f7UID39SXGMiEmuAurSE05z1/lMvaGmTAiq3nT3qFv0=","lvZ6CTBg63NxaGaPwCqEbAPYA2lMLARoIhWv9OhTQsQ="],"step":16777216},"pho/large/onnx/decoder_model_merged_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-large-mobile/resolve/5b2d29fcbcc02a10af066b0ec9dda565a8dbfc2f/onnx/decoder_model_merged_quantized.onnx","size":978471183,"hash":"od1cHXuBnhp7NWVsIqG/XqNkeLlzRMxDnd2Y8HIzavM=","parts":["WM9gg3gZmx9Yjkh2AkIv3xJJmu+kWOHORoPbN9uMiXs=","/wFnIrKVHWckeB8iGtXV7C3xg7GrNX3Hn1dbOPemyRM=","pcYFe7aoz15T/+R4vqKJtYCS0XOKc6pFrycDQZe0dKA=","MOfAmL3pnJuFyec+AGjXAsdLeipCjxGHv2UK3rS/TP0=","uOuTpfccQpojcFc8J1c/8uzRM+1o4N/WutlZF1xq60I=","ABK2BiVpnqEmAvBfEihLMjjdfYJV2Zvz7zLuLCR9fgQ=","rksrXQ3AKUKGnOVucnHDZOsWUjMH+ymyf2jjj7shdhE=","zb+IYrDql+LpjeJoMW7h8yUxv9JNARqx9163pmvpy0Q=","C0oaRPHlmGdhB58LuyQAtbb0AVBPAyRZKHMkK+ljYT4=","vhZ+sg/VoI7qISpwM8JmmzKsswVJOCehqqftD+DTryU=","UrwicrrueJl5L5e2fLx5e4jOyvIEGfroxDV7klmzCD8=","JuEwM95YugSPI+VLHZlpukK8TRi7PYRiNzfs3EICquQ=","iPPA2x9oQTe+q5h41XB1bdW3VDN9SLZS4H+V9H76yJM=","zOes39EssuD6uFELj7n2Ll6vjDQWHFRCSjnSCkL5DpM=","SkdLosS+Yy+PwPJ18uOfLMJqC8dxTpN/jZLt5Q+a/mc=","clg6SI0Ldb1f+nptKAY/ajJnRh5A9UvBFuS5Ej8tBeE=","2HVd9fiJqFLDec2N0AwSxcGsRxjuPOJfHe4RktJcoLs=","2Hcbg12fZt5+rcjaVjvPmntSifk3pyiWjvzsZ2l8j7E=","wCe458/nlX42OQjw9xUt4xwuRWNJVv2i6i7OFSrWOTs=","pLYX12LibORwgrIBk0MpYjRh80V60KUuh4gLL/aHUdA=","Too7Mei6CCaapuRf/XIZT4efsdIaczFW1R0cBmgAYwI=","cdUAIMHdWdyVe/6TFsamXuc/OBryKnXCbeYgUeKYco0=","HmReHoplkXc6fZN4sj97mBFNduTTYwaqx/3f5n2ZdNM=","jycqVO3hHK2ZewTkF8huI6gavYc4dLzywndOlZyzeFU=","y4pzEMUMtNhdFZOFSqikOWhFTEz9fBeQEinLImicRCA=","VEL7MdA8NTHlImUG8BFashK9YsJDhY+WWTFIk/HqYuA=","9V5gmkThi4skwWN8ZJtDOfs3ISnmlpC9rGi/YTY3N+A=","ztHkeigWYGk3XlunMVahOjdHUfODW4Wi2Qp804SnvwU=","b9dIUZ2i/Vh+Q4N9780rFRoFCdf60UjqibwAE5PReTA=","+0K2T72W0eBYtuf13wDMhGiRC16gICj1DLtY1/G6Jp8=","h3zk8SB3PdTeAsi3503gucTDbPth72D3b/SAtoToWkU=","w0a+1FT0FRRH5grzKAVrvPA+ULMvnWR9UxfRJKnA2wo=","fy/WnDDmtZSg8TzkQqQF5ZZwpY3+sOBTs1P+5i2W4OE=","ZQoVygury6wbrDgdngQhMZVbH/xsXjwrX4lodXndv+4=","ULllh5hrpym++f/SnaKv18OzhsnsaUTLIEOb/MI9lyU=","+0AX39NinTRmlgNIVuW/7MaQmMAQciua1hc9jgdNbQM=","KE6+1CXrqXo7XhM3WW8uzUNt3V3CfDOja7h4nCS0qkI=","pAEPTi9NPUq+Nfx3e6zpo4+f6VGf3HQlfNbPzcyYvRo=","UnIKBcv2WE2WykrC5RBNv4PCYU0Euj3iJxzHrdd3Z58=","cZz1V6udsW+jr6NLQ7Libyv9ci7ouAlJxfSerYHA5cU=","z/CEKMrAMci2Q2mfAJ4UzBAfGmnHpftA0MRQmgX0gF0=","hcaeWfw+S9CKvTyMoGz/qFyQYDLVW9FOVq3/yMUmoik=","sKmoWm+Pw3EP8hGBnhLaaLXYC6AebngLAxH6+sR45Tw=","eHnlcAXh6ddEW84J8R7yQAfDSqpdmZNTNlHa89FIjfE=","w/FRet+A6uhNYjianhd6QWdIqjdTDZiMdymwujms3F0=","JrOMOVTJ/oA5VtQtnd8Dabcr4cBAp1bH/fCKXeeI/Og=","XOWSSFG53weBiGo7fusi2hBGN0BYxnLfn3GNlwmD1Ug=","6Y8kc7XDTs6yoQHIrnlqRuBS35ftGjFrSFeZitSMfco=","w/3xuZFfbOPP6jGF+6lrKsLTmhZ+/sEymTrHfD5+ESg=","JtHjaGToAjw+VYuY8GWBr3xq6qJV0210ii/qlYUvVPw=","6DidXIyqVr2/S6E7XSKJt8dkLyBHU3m7SJHAruE3L5w=","CtfDyAc89Phu8tCq9/tGVFKZDWk7GEwoZDOIAiHg6Cg=","en4JgP4svhKWeM8OpxekLXlzQc6dIlX6G93kQdGjIRQ=","ik0EIwXv9wxYPkPZbGpJAX9qvJiiXTR/L2tvvNi04KU=","htL4+8b0qWIJ0uWmsO7z5+PmU95gwtMm9TMrHtJ5zz8=","HVFckRioPZVa+g6tDEDDUp7BAWRGd9H6q8Qkvn5ECqI=","zrrQS2RVuJWnEY3z3L4t4sEgW4D5/ShaFrdeNmsO9pw=","9/TIR/a1RdfsXl57D5inM1ntSNVYQhNR0NHoI7Kx2OU=","POuEgFQeCm5MX9zuAbTewlDyYozu0zBGrrSwPstdF1A="],"step":16777216},"zip30/encoder.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/encoder.int8.onnx","size":27699063,"hash":"jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg="},"zip30/decoder.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/decoder.onnx","size":5165084,"hash":"zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8="},"zip30/joiner.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/joiner.int8.onnx","size":1033417,"hash":"cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE="},"zip30/tokens.txt":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/tokens.txt","size":23238,"hash":"yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI="}};
const hashes={"transformers.min.js":"sha256-qlACtw54l5jaJj9fmcYr0+j80MEZJYpJPEDBgGSDZfo=","ort-wasm-simd-threaded.jsep.wasm":"sha256-xGZV6KlK/EUzjUyyuEBHX4jlAS1SRQmRblBQecAL+jk=","ort-wasm-simd-threaded.jsep.mjs":"sha256-8hgAnYp3vtOk4R052LQWe9+PeVwnbgtSVhf03lL9+3M=","pho/small/config.json":"sha256-oeyvangeXQWhtPbc+Zcbn4ecwj1bYg9upXYq5JasSVo=","pho/small/tokenizer_config.json":"sha256-N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg=","pho/small/generation_config.json":"sha256-aXfABqd6yT2s1BI3nX36I3ZYmktz6YXYrZEh4E/Lvh4=","pho/small/tokenizer.json":"sha256-7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY=","pho/small/preprocessor_config.json":"sha256-mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8=","pho/small/onnx/encoder_model_quantized.onnx":"sha256-WZlMFPs+lSPhtRj/0tnrIVLIxsh0O/Iti9ity1hwri8=","pho/small/onnx/decoder_model_merged_quantized.onnx":"sha256-xSTyeIRewf3BV/XA/GsFpUH5DKEdn2NiwuY9x4Fo4Jw=","pho/medium/config.json":"sha256-wPOdpd6tkJNXKKmRe7FbfyBHNlLQSGCoSQVeVFWKHYI=","pho/medium/tokenizer_config.json":"sha256-N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg=","pho/medium/generation_config.json":"sha256-p3b8bnW6us99ADZoe21g1bnqP3cRaoC8MjlJUFuO9VA=","pho/medium/tokenizer.json":"sha256-7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY=","pho/medium/preprocessor_config.json":"sha256-mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8=","pho/medium/onnx/encoder_model_quantized.onnx":"sha256-DKCvuS6/ouc+lRuaUiU54HGy8FU0FyMQ7npIosw5yxA=","pho/medium/onnx/decoder_model_merged_quantized.onnx":"sha256-5Gq+Qle/PR08wWNbyfhzRZxc2mzJ+Ys9ayU2iP8TkX8=","pho/large/config.json":"sha256-PVwd1Nh3ILrL2gJCXVG4VzXD7QRwysYnhXqJl1wVxEc=","pho/large/tokenizer_config.json":"sha256-N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg=","pho/large/generation_config.json":"sha256-ziIhQcRVFKpBLFmPrUNSg2ZWNYUUNXK+BqARxCf9A1k=","pho/large/tokenizer.json":"sha256-7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY=","pho/large/preprocessor_config.json":"sha256-mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8=","pho/large/onnx/encoder_model_quantized.onnx":"sha256-V8/VmQOKjw3yewwqwSDAcQHWfC9RT310GsCtDn65XoA=","pho/large/onnx/decoder_model_merged_quantized.onnx":"sha256-od1cHXuBnhp7NWVsIqG/XqNkeLlzRMxDnd2Y8HIzavM=","zip-worker.js":"sha256-cDAGAdxkQmadNj6uxbMCTC4JuEc6aS1Ekp6Id6lpH0I=","sherpa-onnx-wasm-web.js":"sha256-klQeYP4IGraDE0+2uW9A01D6CWBEGJdLoAnozFvfKzA=","sherpa-onnx-wasm-web.wasm":"sha256-qTArOHflbMISpK3EWO/g/HuwhI/lMQXFdMeUFG5BkfM=","sherpa-onnx-asr.js":"sha256-GR7jYCtiGRyNGanPpm1fOhD0VDZfr62jtW7XKNcLEwI=","zip30/encoder.int8.onnx":"sha256-jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg=","zip30/decoder.onnx":"sha256-zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8=","zip30/joiner.int8.onnx":"sha256-cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE=","zip30/tokens.txt":"sha256-yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI=","pho-worker.js":"sha256-3yCDKOsJE0fw72tkblsMLdlOWEAkHyFYgjRlRmQ8bKU=","mic-pcm.js":"sha256-n5RUKWIQfeqBJpNJQcMXfRpHgH/62+hqgJ57EL8TMDw=","index.html":"sha256-Ej+p5Qy5IMXsIaJg0KR6erM/AGvSMsYsHwqgolL1DZs=","manifest.webmanifest":"sha256-hZjX5/H6xifRcTSeBC+YZX2G1ie5KQC+cXoXJ72TN6k=","app-192.png":"sha256-3Da7NY2vuw6OLZ6pFYBDZV4XKYL5bfmZXBXqZb3PE0g=","app-512.png":"sha256-5qyJZf3WOq3kqk27puJqfkUiPKEZO9yUJp/XQV4wDFE=","kinh-so.css":"sha256-G7tt58p8Zzm2jVaQ+PvciF0WTxfxR01PCrVfumE9+B0=","kinh-so.js":"sha256-P5AIZT1uLC9hbcbMudLdEJbeOEDqerKdQkBGwKdTDKw=","danh-muc.js":"sha256-OFXN/W+WMOLaITlGsNpWypWI+FlD64cs/3BU8RXveKw=","so-khai.woff2":"sha256-w8oUMhloKhzto7nCKgZwwHxAhsavtIyqi4KkNkkuA+0=","so-nom.woff2":"sha256-irt2KxLSmZsAmcUi98xYaOApR+LcL8TaqUEmaJL/wms=","model-Qu.js":"sha256-JIffE0bPwn1T5g/gGQob4v5iJ4ukxrTlqflo+4yavqA=","model-Nh.js":"sha256-Y3KK+uYx6VCVufe+bba6yMsuMy9VaK6pn5eE8QVGM/I=","model-So.js":"sha256-JISo6aQnJ86gjCaLr0IQukH4JaDd1pqzMPPVo2UV5cI=","xem.js":"sha256-dIvR/M9/bLh1OadLkoNDaa436M5wS0h64FqqZkynQ+A=","mau-Qu.js":"sha256-J5ReJNJCTNvQTpfmuoXArtdfTGV61mefdoAa+S/AZqE=","mau-Nh.js":"sha256-Udfrtp6hABX2hYVyXplPl8rAmo4TPEai68lUkoRVlb0=","mau-So.js":"sha256-O8dk8lVnQQHBVwTA00YQFFrP3nSRBGFKgWixvifduWw=","libs.js":"sha256-5kk4q9Yex58Dea/fTFkSWFBtqAG3wuJSlUTzO4q4dqc=","encoder.js":"sha256-yoxxUB46ccEkKqD0KX62P48CARyRFCV08ZGwFlzkY5c=","decoder.js":"sha256-oSUrT/tNPk5ZjXMEueGhq4U7kPONZg+uFngGXNzHy48="};
// Build supplies the list of public files with their integrity hashes.
const scope=self.registration.scope,cacheName='kinhso.offline.'+scope
const keyFor=f=>scope+f+'?ks='+encodeURIComponent(hashes[f])
const names=Object.values(packs).flat()
const micPacks=['voice','medium','large','zip']
const micFiles=new Set(micPacks.flatMap(id=>packs[id]))
// PhoWhisper packs reuse a single WASM runtime, even on upgrades from Small.
const shared=new Set(packs.voice.filter(f=>packs.medium.includes(f)&&packs.large.includes(f)))
// Fetch large weights in independently verified ranges. Each batch is resumable.
const pieces=file=>remote[file]?.parts?.map((hash,i)=>({
 key:keyFor(file)+'&part='+i+'&sha='+encodeURIComponent(hash),
 integrity:'sha256-'+hash,
 range:'bytes='+i*remote[file].step+'-'+Math.min((i+1)*remote[file].step-1,remote[file].size-1)
}))||[{key:keyFor(file),integrity:hashes[file]}]
const hasModel=(files,saved)=>files.some(f=>!shared.has(f)&&pieces(f).some(p=>saved.has(p.key)))
async function readModel(cache,file){
 const parts=pieces(file)
 let i=0
 const body=new ReadableStream({
  async pull(controller){
   const response=await cache.match(parts[i++].key)
   if(!response)throw Error('Gói mic chưa đầy đủ.')
   controller.enqueue(new Uint8Array(await response.arrayBuffer()))
   if(i===parts.length)controller.close()
  }
 })
 return new Response(body,{headers:{'Content-Length':String(remote[file].size),'Content-Type':'application/octet-stream'}})
}
const jobs=new Map()
async function put(file,part=pieces(file)[0]){
 const {key,integrity,range}=part
 if(jobs.has(key))return jobs.get(key)
 const job=(async()=>{
  const cache=await caches.open(cacheName)
  if(await cache.match(key))return
  const opts={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',integrity}
  if(range)opts.headers={Range:range}
  const response=await fetch(remote[file]?.url||key,opts)
  if(!response.ok||(response.redirected&&!remote[file])||(range&&response.status!==206))throw Error('Không tải được '+file)
  // CacheStorage cannot store HTTP 206 directly. SRI has already checked the bytes.
  const headers={'Content-Type':'application/octet-stream'}
  if(remote[file]&&!range)headers['Content-Length']=String(remote[file].size)
  await cache.put(key,remote[file]?new Response(response.body,{headers}):response)
 })()
 jobs.set(key,job)
 try{await job}finally{jobs.delete(key)}
}
async function saveBatch(files,current,port){
 const list=files.flatMap(file=>pieces(file).map(part=>({file,part})))
 const pending=list.filter(x=>!current.has(x.part.key))
 let done=list.length-pending.length
 const report=()=>port.postMessage({progress:done+' / '+list.length+' phần. Giữ trang mở.'})
 report()
 // Bound individual service worker events even on slow mobile networks.
 for(const {file,part} of pending.filter(x=>!x.part.range)){
  await put(file,part)
  done++;report()
 }
 const ranges=pending.filter(x=>x.part.range)
 for(let i=0;i<Math.min(ranges.length,9);i+=3){
  await Promise.all(ranges.slice(i,i+3).map(async({file,part})=>{
   await put(file,part)
   done++;report()
  }))
 }
 return done<list.length
}
self.addEventListener('install',e=>e.waitUntil(Promise.all(packs.core.map(f=>put(f)))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName),keep=new Set(names.flatMap(f=>pieces(f).map(p=>p.key)))
 for(const item of await cache.keys())if(!keep.has(item.url))await cache.delete(item)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const path=req.url.slice(scope.length).split('?')[0]||'index.html'
 if(!names.includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  if(remote[path]?.parts)return readModel(cache,path)
  const hit=await cache.match(keyFor(path))
  if(!hit)return micFiles.has(path)?Response.error():fetch(req)
  // A controlled page and its nested ONNX workers can use shared WASM memory.
  if(path==='index.html'||path==='pho-worker.js'||path.endsWith('.mjs')||req.destination==='worker'){
   const headers=new Headers(hit.headers)
   headers.set('Cross-Origin-Embedder-Policy','require-corp')
   if(path==='index.html')headers.set('Cross-Origin-Opener-Policy','same-origin')
   return new Response(hit.body,{headers})
  }
  return hit
 })())
})
self.addEventListener('message',e=>{
 const port=e.ports[0],op=e.data?.op,pack=e.data?.pack
 if(!port||!e.source?.url.startsWith(scope))return
 e.waitUntil((async()=>{
  try{
   if(op==='activate'){
    const tabs=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(scope))
    if(tabs.length>1)throw Error('Hãy đóng các thẻ Kính Sớ khác rồi thử lại.')
    await self.skipWaiting()
    port.postMessage({ok:true});return
   }
   const cache=await caches.open(cacheName)
   if(op==='save'||op==='delete'){
    if(!Object.hasOwn(packs,pack)||pack==='core')throw Error('Gói không hợp lệ.')
    const current=new Set((await cache.keys()).map(x=>x.url))
    if(op==='save'){
     if(await saveBatch(packs[pack],current,port)){port.postMessage({more:true});return}
    }else{
     const keepRuntime=micPacks.some(id=>id!==pack&&id!=='zip'&&hasModel(packs[id],current))
     for(const file of packs[pack]){
      if(shared.has(file)&&keepRuntime)continue
      for(const {key} of pieces(file))await cache.delete(key)
     }
    }
   }
   const saved=new Set((await cache.keys()).map(x=>x.url)),state={}
   for(const [id,files] of Object.entries(packs)){
    const count=files.filter(f=>pieces(f).every(p=>saved.has(p.key))).length
    state[id]=hasModel(files,saved)?Math.max(count,1):0
   }
   port.postMessage({state,version})
  }catch(err){port.postMessage({error:op==='activate'?err.message:'Chưa hoàn tất. Kiểm tra kết nối và dung lượng thiết bị rồi thử lại.'})}
 })())
})
