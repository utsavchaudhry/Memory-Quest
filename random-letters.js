var allLetters = [];
var allLettersBoxes = [];
var isSolved = false;
var wordList = [];
var gamestarted = false;
var startBtnPos = new THREE.Vector3();
var leftHand;
var rightHand;

AFRAME.registerComponent('random-letters-from-file', {
    schema: {
        filePath: {type: 'string'}, // Path to the file
        scale: {type: 'string', default: '1 1 1'},
        spacing: {type: 'number', default: 1}
    },

    init: function() {
        const el = this.el;
        const data = this.data;
        
        allLetters = [];
        allLettersBoxes = [];
        wordList = [];
        isSolved = false;

        // Function to load words from a file
        this.loadWords(data.filePath, (words) => {
            wordList = words;
        });
    },
    
    spawn: function() {
        const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
        this.spawnLetters(randomWord, this.data.scale, this.data.spacing, this.el);
    },

    loadWords: function(filePath, callback) {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', filePath, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4 && xhr.status === 200) {
                const words = xhr.responseText.split('\n').map(w => w.trim()).filter(w => w);
                callback(words);
            }
        };
        xhr.send();
    },

    spawnLetters: function(word, scale, spacing, el) {
        const spawnedPositions = [];
        const cameraYPosition = this.el.sceneEl.camera.el.getAttribute('position').y;

        // Function to generate a random point on a sphere
        function randomPointOnSphere(radius) {
            const theta = 2 * Math.PI * Math.random();
            const phi = Math.acos(2 * Math.random() - 1);
            return {
                x: radius * Math.sin(phi) * Math.cos(theta),
                y: 2,
                z: radius * Math.cos(phi)
            };
        }

        // Check for overlap
        function isOverlap(position, existingPositions, spacing) {
            return existingPositions.some(pos => {
                const dx = pos.x - position.x;
                const dy = pos.y - position.y;
                const dz = pos.z - position.z;
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
                return distance < spacing;
            });
        }

        // Splitting the string into individual characters
        const characters = word.split('');

        var count = 0;
        
        var allTextures = [];
        
        var textureLoaderBlue = new THREE.TextureLoader();
        var myTextureBlue = textureLoaderBlue.load('Textures/blue.png');
        allTextures.push(myTextureBlue);
        
        var textureLoaderGreen = new THREE.TextureLoader();
        var myTextureGreen = textureLoaderGreen.load('Textures/green.png');
        allTextures.push(myTextureGreen);
        
        var textureLoaderPink = new THREE.TextureLoader();
        var myTexturePink = textureLoaderPink.load('Textures/pink.png');
        allTextures.push(myTexturePink);
        
        var textureLoaderRed = new THREE.TextureLoader();
        var myTextureRed = textureLoaderRed.load('Textures/red.png');
        allTextures.push(myTextureRed);
        
        var textureLoaderYellow = new THREE.TextureLoader();
        var myTextureYellow = textureLoaderYellow.load('Textures/yellow.png');
        allTextures.push(myTextureYellow);
        
        function getRandomElementAndRemove(arr) {
            // Check if the array is empty
            if (arr.length === 0) {
                throw new Error("Array is empty");
            }

            // Generate a random index
            const randomIndex = Math.floor(Math.random() * arr.length);

            // Retrieve the element at the random index
            const element = arr[randomIndex];

            // Remove the element from the array
            arr.splice(randomIndex, 1);

            // Return the removed element
            return element;
        }

        
        characters.forEach(char => {
            let position;
            let overlap = false;

            do {
                position = randomPointOnSphere(1); // Generate a new position
                overlap = isOverlap(position, spawnedPositions, spacing);
            } while (overlap); // Repeat until a non-overlapping position is found
            
            spawnedPositions.push(position); // Store the position

            const letter = document.createElement('a-entity');
            letter.setAttribute('gltf-model', `#model-${char}`);
            letter.setAttribute('position', position);
            letter.setAttribute('scale', scale);
            letter.setAttribute('class', "cube");
            letter.setAttribute('id', char);

            var myTexture = getRandomElementAndRemove(allTextures);
            myTexture.flipY = false;
            letter.addEventListener('model-loaded', () => {
                letter.setAttribute('mixin', "cube");
                letter.object3D.traverse(function(node) {
                if (node.isMesh) {
                    node.material.map = myTexture;
                    node.material.needsUpdate = true;
                }
            });
            });
            
            el.appendChild(letter);
            allLetters.push(letter);
            
            /*
            var tex = new THREE.TextureLoader().load('diffuse.png');
            tex.flipY = false; // for glTF models.

            el.addEventListener('model-loaded', function (e {
              e.detail.model.traverse(function(node) {
                if (node.isMesh) node.material.map = tex;
              });
            });
            
            /*
            const letterBox = document.createElement('a-entity');
            letterBox.setAttribute('gltf-model', "#LetterBox");
            position.x = count * 0.25;
            count++;
            position.y = 1;
            position.z = -1;
            letterBox.setAttribute('position', position);
            letterBox.setAttribute('scale', scale);
            el.appendChild(letterBox);
            allLettersBoxes.push(letterBox);*/
            
        });
    },
    
    tick: function () {
        
        if (isSolved){
            return;
        }
        
		var el = this.el;
        
        /*
        for (let i = 0; i < allLettersBoxes.length; i++) {
            var box = allLettersBoxes[i];
            var boxPosition = new THREE.Vector3();	
            box.object3D.getWorldPosition(boxPosition);
            
            for (let j = 0; j < allLetters.length; j++) {
                var letter = allLetters[j];		
                var letterPosition = new THREE.Vector3();
                letter.object3D.getWorldPosition(letterPosition);
                
                var distance = boxPosition.distanceTo(letterPosition);
                if (distance < 0.05){
                    box.setAttribute('visible', "false");
                    break;
                }
                
                if (j == allLetters.length - 1) {
                    box.setAttribute('visible', "true");
                }
            }
        }*/
        
        var isOrganized = true;
        
        for (let i = 0; i < allLetters.length; i++) {
            
            var letter = allLetters[i];		
            var letterPosition = new THREE.Vector3();
            letter.object3D.getWorldPosition(letterPosition);
            
            if (Math.abs(letterPosition.x) <= 0.9 && 
                Math.abs(letterPosition.y - 1) <= 0.05 && 
                Math.abs(letterPosition.z + 1) <= 0.2) {
                
            } else {
                isOrganized = false;
                break;
            }
        }
        
        if (isOrganized) {
            let copiedEntities = allLetters.slice(); 
            let sortedEntities = copiedEntities.sort((a, b) => {
                let aPosition = a.getAttribute('position');
                let bPosition = b.getAttribute('position');

                // Compare the x-coordinates
                return aPosition.x - bPosition.x;
            });
            
            var currentSpelledWord = "";
            for (let i = 0; i < sortedEntities.length; i++) {
                var letter = sortedEntities[i].getAttribute('id');
                currentSpelledWord += letter;
            }
            
            for (let i = 0; i < wordList.length; i++) {
                if (wordList[i] == currentSpelledWord) {
                    isSolved = true;
                    console.log("Solved!!\nWord: " + currentSpelledWord);
                    
                    var winpanel = document.getElementById('win-panel');
                    if (winpanel) {
                        winpanel.setAttribute('visible', "true");
                    } else {
                        console.log('Win Panel not found!!');
                    }

                    var introTxt = document.getElementById('introTxt');
                    if (introTxt) {
                        introTxt.setAttribute('visible', "false");
                    } else {
                        console.log('Intro Text not found!!');
                    }
                    
                    return;
                }
            }
        }
	}
});

AFRAME.registerComponent('start-btn', {
    
	init: function () {		
        gamestarted = false;
        this.el.object3D.getWorldPosition(startBtnPos);
        leftHand = document.getElementById('lhand');
        rightHand = document.getElementById('rhand');
	},
    
    startGame: function() {
        
        if (gamestarted){
            return;
        }
        
        let spawnerEntity = document.querySelector('[random-letters-from-file]');
        let spawner = spawnerEntity.components['random-letters-from-file'];

        if (spawner) {
            spawner.spawn();
            this.el.setAttribute('visible', "false");
            this.el.removeAttribute('static-body');
            var startBtnTxt = document.getElementById('startBtnTxt');
            if (startBtnTxt) {
                startBtnTxt.setAttribute('visible', "false");
            } else {
                console.log('Start Button Text not found!!');
            }
            gamestarted = true;
        }
    },
    
    tick: function () {
        
        if (gamestarted){
            return;
        }
        
        var lpos = new THREE.Vector3();
        var rpos = new THREE.Vector3();
        
        leftHand.object3D.getWorldPosition(lpos);
        rightHand.object3D.getWorldPosition(rpos);
        
        var ldis = lpos.distanceTo(startBtnPos);
        var rdis = rpos.distanceTo(startBtnPos);
        
        if (ldis < 0.05 || rdis < 0.05) {
            this.startGame();
        }
        
    }
});
