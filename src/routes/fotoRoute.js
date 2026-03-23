import express from 'express';
import * as controller from '../controllers/fotoController.js';
import { upload } from '../utils/fotoHelper.js';

const router = express.Router();

router.post('/:id/foto', upload.single('foto'), controller.uploadFoto);
// upload.single('foto') é o middleware do Multer que processa o upload de um único arquivo com o campo 'foto'
router.get('/:id/foto', controller.verFoto);

export default router;
