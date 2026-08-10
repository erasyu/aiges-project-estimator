import './style.css'
import { createEstimator } from './estimator.js'

const root = document.querySelector('#estimator')
if (root) {
  createEstimator(root)
}
