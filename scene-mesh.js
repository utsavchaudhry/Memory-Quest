 const RealityAccelerator = require('ratk');

AFRAME.registerComponent('scene-mesh', {

    init: function () {
        this.scene = this.el.sceneEl.object3D;
        this.renderer = this.el.sceneEl.renderer;
        this.ratk = new RealityAccelerator(renderer.xr);
        setupRATK(); 
    },

    update: function() {

    },


    tick: function() {
        this.ratk.update();
    },


    setupRATK: function() {
        ratk = new RealityAccelerator(renderer.xr);
        ratk.onPlaneAdded = handlePlaneAdded;
        ratk.onMeshAdded = handleMeshAdded;
        scene.add(ratk.root);
        renderer.xr.addEventListener('sessionstart', () => {
            setTimeout(() => {
                ratk.restorePersistentAnchors().then(() => {
                    ratk.anchors.forEach((anchor) => {
                        buildAnchorMarker(anchor, true);
                    });
                });
            }, 1000);
            setTimeout(() => {
                if (ratk.planes.size == 0) {
                    renderer.xr.getSession().initiateRoomCapture();
                }
            }, 5000);
        });
    },
    
  
    handlePlaneAdded: function(plane) {
        const mesh = plane.planeMesh;
        mesh.material = new MeshBasicMaterial({
            wireframe: true,
            color: Math.random() * 0xffffff,
        });
    },
    


    handleMeshAdded: function(mesh) {
        const meshMesh = mesh.meshMesh;
        meshMesh.material = new MeshBasicMaterial({
            wireframe: true,
            color: Math.random() * 0xffffff,
        });
        meshMesh.geometry.computeBoundingBox();
        const semanticLabel = new Text();
        meshMesh.add(semanticLabel);
        semanticLabel.text = mesh.semanticLabel;
        semanticLabel.anchorX = 'center';
        semanticLabel.anchorY = 'bottom';
        semanticLabel.fontSize = 0.1;
        semanticLabel.color = 0x000000;
        semanticLabel.sync();
        semanticLabel.position.y = meshMesh.geometry.boundingBox.max.y;
        mesh.userData.semanticLabelMesh = semanticLabel;
    }
  })